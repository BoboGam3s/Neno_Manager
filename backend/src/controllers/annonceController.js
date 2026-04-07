'use strict';
const { 
  Annonce, AnnonceVersion, EvenementCorporate,
  Valeur, ReferenceReglementaire, Article,
  ListeDiffusion, Destinataire
} = require('../models');
const numberingEngine = require('../services/numbering');
const docGenerator = require('../services/docGenerator');
const emailService = require('../services/emailService');
const { Op } = require('sequelize');
const dayjs = require('dayjs');
const fs = require('fs');
const path = require('path');

const getAnnonces = async (req, res) => {
  const { evenement_id, numero, statut } = req.query;
  const where = {};
  if (evenement_id) where.evenement_id = evenement_id;
  if (numero) where.numero = { [Op.like]: `%${numero}%` };
  if (statut) where.statut = statut;

  const list = await Annonce.findAll({
    where,
    include: [{ model: EvenementCorporate, as: 'evenement' }],
    order: [['createdAt', 'DESC']]
  });
  res.json(list);
};

const getAnnonceById = async (req, res) => {
  const item = await Annonce.findByPk(req.params.id, {
    include: [
      { model: EvenementCorporate, as: 'evenement' }
    ]
  });
  if (item) res.json(item);
  else res.status(404).send();
};

const createAnnonce = async (req, res) => {
  const { evenement_id, date_generation, contenu_json } = req.body;
  
  // 1. Generate Numero (AN prefix)
  const numero = await numberingEngine.getNextNumber('AN');

  // 2. Create Annonce
  const annonce = await Annonce.create({
    numero,
    evenement_id,
    date_generation,
    statut: 'brouillon',
    version: 1,
    contenu_json
  });

  // 3. Create Version 1
  await AnnonceVersion.create({
    annonce_id: annonce.id,
    version: 1,
    contenu_json,
    created_by: req.user.id
  });

  const fullAnnonce = await Annonce.findByPk(annonce.id, {
    include: [{ model: EvenementCorporate, as: 'evenement' }]
  });

  res.status(201).json(fullAnnonce);
};

const updateAnnonce = async (req, res) => {
  const annonce = await Annonce.findByPk(req.params.id);
  if (!annonce) return res.status(404).send();

  const { contenu_json, statut } = req.body;
  
  const nextVersion = annonce.version + 1;

  await annonce.update({
    statut: statut || annonce.statut,
    version: nextVersion,
    contenu_json: contenu_json || annonce.contenu_json
  });

  // Create new version history
  await AnnonceVersion.create({
    annonce_id: annonce.id,
    version: nextVersion,
    contenu_json: contenu_json || annonce.contenu_json,
    created_by: req.user.id
  });

  const fullAnnonce = await Annonce.findByPk(annonce.id, {
    include: [{ model: EvenementCorporate, as: 'evenement' }]
  });

  res.json(fullAnnonce);
};

const deleteAnnonce = async (req, res) => {
  const annonce = await Annonce.findByPk(req.params.id);
  if (annonce) {
    await AnnonceVersion.destroy({ where: { annonce_id: annonce.id } });
    await annonce.destroy();
    res.json({ message: 'Deleted' });
  } else res.status(404).send();
};

const downloadAnnonce = async (req, res) => {
  try {
    const annonce = await Annonce.findByPk(req.params.id, {
      include: [{ model: EvenementCorporate, as: 'evenement' }]
    });

    if (!annonce) return res.status(404).json({ message: 'Annonce non trouvée' });

    // Fetch related items from contenu_json IDs
    const cJson = annonce.contenu_json || {};
    const [valeurs, references, articles] = await Promise.all([
      Valeur.findAll({ where: { id: cJson.valeurs || [] } }),
      ReferenceReglementaire.findAll({ where: { id: cJson.references || [] } }),
      Article.findAll({ where: { id: cJson.articles || [] } })
    ]);

    // Prepare data for template
    const templateData = {
      numero: annonce.numero,
      date_generation: dayjs(annonce.date_generation).format('DD/MM/YYYY'),
      evenement_nom: annonce.evenement.nom,
      valeurs: valeurs.map(v => ({ ticker: v.ticker, libelle: v.libelle, code: v.code })),
      references: references.map(r => ({ type: r.type, contenu: r.contenu })),
      articles: articles.map(a => ({ ordre: a.ordre, contenu_fr: a.contenu_fr }))
    };

    const buffer = await docGenerator.generateDocument('annonce_template_fr.docx', templateData);

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
    res.setHeader('Content-Disposition', `attachment; filename=Annonce_${annonce.numero}.docx`);
    res.send(buffer);

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur lors de la génération du document' });
  }
};

const diffuseAnnonce = async (req, res) => {
  try {
    const annonce = await Annonce.findByPk(req.params.id, {
      include: [{ model: EvenementCorporate, as: 'evenement' }]
    });

    if (!annonce) return res.status(404).json({ message: 'Annonce non trouvée' });

    // 1. Generate Buffer
    const cJson = annonce.contenu_json || {};
    const [valeurs, references, articles] = await Promise.all([
      Valeur.findAll({ where: { id: cJson.valeurs || [] } }),
      ReferenceReglementaire.findAll({ where: { id: cJson.references || [] } }),
      Article.findAll({ where: { id: cJson.articles || [] } })
    ]);

    const templateData = {
      numero: annonce.numero,
      date_generation: dayjs(annonce.date_generation).format('DD/MM/YYYY'),
      evenement_nom: annonce.evenement.nom,
      valeurs: valeurs.map(v => ({ ticker: v.ticker, libelle: v.libelle, code: v.code })),
      references: references.map(r => ({ type: r.type, contenu: r.contenu })),
      articles: articles.map(a => ({ ordre: a.ordre, contenu_fr: a.contenu_fr }))
    };

    const buffer = await docGenerator.generateDocument('annonce_template_fr.docx', templateData);

    // 2. Find Diffusion List
    const list = await ListeDiffusion.findOne({
      where: { evenement_id: annonce.evenement_id },
      include: [{ model: Destinataire, as: 'destinataires' }]
    });

    if (!list || !list.destinataires || list.destinataires.length === 0) {
      return res.status(400).json({ message: 'Aucune liste de diffusion trouvée pour cet événement' });
    }

    // 3. Send Email
    await emailService.diffuseDocument(list.destinataires, 'Annonce', annonce.numero, buffer);

    // 4. Update Status
    await annonce.update({ statut: 'diffuse' });

    res.json({ message: 'Annonce diffusée avec succès' });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur lors de la diffusion' });
  }
};

const generateTrilingualAnnonce = async (req, res) => {
  try {
    const annonce = await Annonce.findByPk(req.params.id, {
      include: [{ model: EvenementCorporate, as: 'evenement' }]
    });

    if (!annonce) return res.status(404).json({ message: 'Annonce non trouvée' });

    const cJson = annonce.contenu_json || {};
    const [valeurs, references, articles] = await Promise.all([
      Valeur.findAll({ where: { id: cJson.valeurs || [] } }),
      ReferenceReglementaire.findAll({ where: { id: cJson.references || [] } }),
      Article.findAll({ where: { id: cJson.articles || [] } })
    ]);

    const dynamicFields = typeof cJson === 'object' ? cJson : {};

    const templateData = {
      numero: annonce.numero,
      date_generation: dayjs(annonce.date_generation).format('DD/MM/YYYY'),
      evenement_nom: annonce.evenement.nom,
      valeurs: valeurs.map(v => ({ ticker: v.ticker, libelle: v.libelle, code: v.code })),
      references: references.map(r => ({ type: r.type, contenu: r.contenu })),
      articles: articles.map(a => ({ ordre: a.ordre, contenu_fr: a.contenu_fr })),
      ...dynamicFields
    };

    const buffers = await docGenerator.generateAllLanguages('annonce_template', templateData);
    
    // Write buffers to disk (ensure uploads directory exists)
    const uploadsDir = path.resolve(__dirname, '../../../uploads');
    if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

    const paths = {};
    for (const lang of ['fr', 'ar', 'en']) {
      if (buffers[lang]) {
        const filePath = path.join(uploadsDir, `Annonce_${annonce.numero}_${lang}.docx`);
        fs.writeFileSync(filePath, buffers[lang]);
        paths[`path_${lang}`] = `/uploads/Annonce_${annonce.numero}_${lang}.docx`;
      }
    }

    await annonce.update({
      path_fr: paths.path_fr || annonce.path_fr,
      path_ar: paths.path_ar || annonce.path_ar,
      path_en: paths.path_en || annonce.path_en,
      statut: 'valide'
    });

    res.json({ message: 'Documents générés avec succès', paths });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur lors de la génération trilingue' });
  }
};

module.exports = {
  getAnnonces, getAnnonceById, createAnnonce, updateAnnonce, deleteAnnonce, downloadAnnonce, diffuseAnnonce, generateTrilingualAnnonce
};
