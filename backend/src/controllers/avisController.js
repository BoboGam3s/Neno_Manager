'use strict';
const { 
  Avis, AvisVersion, EvenementCorporate, 
  CalendrierInstance, EtapeCalendrierInstance, 
  CalendriersType, EtapeCalendrierType,
  Valeur, ReferenceReglementaire, Article,
  ListeDiffusion, Destinataire
} = require('../models');
const numberingEngine = require('../services/numbering');
const calendarEngine = require('../services/calendarEngine');
const docGenerator = require('../services/docGenerator');
const emailService = require('../services/emailService');
const { Op } = require('sequelize');
const dayjs = require('dayjs');
const fs = require('fs');
const path = require('path');

const getAvis = async (req, res) => {
  const { evenement_id, numero, statut } = req.query;
  const where = {};
  if (evenement_id) where.evenement_id = evenement_id;
  if (numero) where.numero = { [Op.like]: `%${numero}%` };
  if (statut) where.statut = statut;

  const list = await Avis.findAll({
    where,
    include: [{ model: EvenementCorporate, as: 'evenement' }],
    order: [['createdAt', 'DESC']]
  });
  res.json(list);
};

const getAvisById = async (req, res) => {
  const item = await Avis.findByPk(req.params.id, {
    include: [
      { model: EvenementCorporate, as: 'evenement' },
      { 
        model: CalendrierInstance, as: 'calendrier',
        include: [{ model: EtapeCalendrierInstance, as: 'etapes' }]
      }
    ]
  });
  if (item) res.json(item);
  else res.status(404).send();
};

const createAvis = async (req, res) => {
  const { evenement_id, date_generation, contenu_json, calendrier, abroge_avis_id } = req.body;
  
  // 1. Generate Numero
  const numero = await numberingEngine.getNextNumber('AV');

  // 2. Create Avis
  const avis = await Avis.create({
    numero,
    evenement_id,
    date_generation,
    statut: 'brouillon',
    version: 1,
    contenu_json,
    abroge_avis_id
  });

  // 3. Create Version 1
  await AvisVersion.create({
    avis_id: avis.id,
    version: 1,
    contenu_json,
    created_by: req.user.id
  });

  // 4. Handle Calendar if provided
  if (calendrier && calendrier.calendrier_type_id) {
    const calInstance = await CalendrierInstance.create({
      calendrier_type_id: calendrier.calendrier_type_id,
      avis_id: avis.id,
      date_reference_j: calendrier.date_reference_j || date_generation
    });

    if (calendrier.etapes && calendrier.etapes.length > 0) {
      for (const etape of calendrier.etapes) {
        await EtapeCalendrierInstance.create({
          calendrier_instance_id: calInstance.id,
          etape_type_id: etape.etape_type_id,
          date_calculee: etape.date_calculee,
          date_forcee: etape.date_forcee,
          is_locked: etape.is_locked
        });
      }
    }
  }

  const fullAvis = await Avis.findByPk(avis.id, {
    include: [
      { model: EvenementCorporate, as: 'evenement' },
      { 
        model: CalendrierInstance, as: 'calendrier',
        include: [{ model: EtapeCalendrierInstance, as: 'etapes' }]
      }
    ]
  });

  res.status(201).json(fullAvis);
};

const updateAvis = async (req, res) => {
  const avis = await Avis.findByPk(req.params.id);
  if (!avis) return res.status(404).send();

  const { contenu_json, statut, calendrier, abroge_avis_id } = req.body;
  
  const nextVersion = avis.version + 1;

  await avis.update({
    statut: statut || avis.statut,
    version: nextVersion,
    contenu_json: contenu_json || avis.contenu_json,
    abroge_avis_id: abroge_avis_id !== undefined ? abroge_avis_id : avis.abroge_avis_id
  });

  // Create new version history
  await AvisVersion.create({
    avis_id: avis.id,
    version: nextVersion,
    contenu_json: contenu_json || avis.contenu_json,
    created_by: req.user.id
  });

  // Handle Calendar updates
  if (calendrier) {
    let calInstance = await CalendrierInstance.findOne({ where: { avis_id: avis.id } });
    if (!calInstance && calendrier.calendrier_type_id) {
      calInstance = await CalendrierInstance.create({
        calendrier_type_id: calendrier.calendrier_type_id,
        avis_id: avis.id,
        date_reference_j: calendrier.date_reference_j
      });
    }

    if (calInstance) {
      if (calendrier.date_reference_j) await calInstance.update({ date_reference_j: calendrier.date_reference_j });
      
      if (calendrier.etapes) {
        // Simple strategy: delete and recreate steps
        await EtapeCalendrierInstance.destroy({ where: { calendrier_instance_id: calInstance.id } });
        for (const etape of calendrier.etapes) {
          await EtapeCalendrierInstance.create({
            calendrier_instance_id: calInstance.id,
            etape_type_id: etape.etape_type_id,
            date_calculee: etape.date_calculee,
            date_forcee: etape.date_forcee,
            is_locked: etape.is_locked
          });
        }
      }
    }
  }

  const fullAvis = await Avis.findByPk(avis.id, {
    include: [
      { model: EvenementCorporate, as: 'evenement' },
      { 
        model: CalendrierInstance, as: 'calendrier',
        include: [{ model: EtapeCalendrierInstance, as: 'etapes' }]
      }
    ]
  });

  res.json(fullAvis);
};

const deleteAvis = async (req, res) => {
  const avis = await Avis.findByPk(req.params.id);
  if (avis) {
    const cal = await CalendrierInstance.findOne({ where: { avis_id: avis.id } });
    if (cal) {
      await EtapeCalendrierInstance.destroy({ where: { calendrier_instance_id: cal.id } });
      await cal.destroy();
    }
    await AvisVersion.destroy({ where: { avis_id: avis.id } });
    await avis.destroy();
    res.json({ message: 'Deleted' });
  } else res.status(404).send();
};

const downloadAvis = async (req, res) => {
  try {
    const avis = await Avis.findByPk(req.params.id, {
      include: [
        { model: EvenementCorporate, as: 'evenement' },
        { 
          model: CalendrierInstance, as: 'calendrier',
          include: [{ model: EtapeCalendrierInstance, as: 'etapes' }]
        }
      ]
    });

    if (!avis) return res.status(404).json({ message: 'Avis non trouvé' });

    // Fetch related items from contenu_json IDs
    const cJson = avis.contenu_json || {};
    const [valeurs, references, articles] = await Promise.all([
      Valeur.findAll({ where: { id: cJson.valeurs || [] } }),
      ReferenceReglementaire.findAll({ where: { id: cJson.references || [] } }),
      Article.findAll({ where: { id: cJson.articles || [] } })
    ]);

    // Prepare data for template
    const templateData = {
      numero: avis.numero,
      date_generation: dayjs(avis.date_generation).format('DD/MM/YYYY'),
      evenement_nom: avis.evenement.nom,
      valeurs: valeurs.map(v => ({ ticker: v.ticker, libelle: v.libelle, code: v.code })),
      references: references.map(r => ({ type: r.type, contenu: r.contenu })),
      articles: articles.map(a => ({ ordre: a.ordre, contenu_fr: a.contenu_fr })),
      calendrier: (avis.calendrier && avis.calendrier.etapes) ? avis.calendrier.etapes.map(e => ({
        libelle: e.libelle || 'Étape', // Might need to fetch etape type name
        date: dayjs(e.date_forcee || e.date_calculee).format('DD/MM/YYYY')
      })) : []
    };

    const buffer = await docGenerator.generateDocument('avis_template_fr.docx', templateData);

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
    res.setHeader('Content-Disposition', `attachment; filename=Avis_${avis.numero}.docx`);
    res.send(buffer);

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur lors de la génération du document' });
  }
};

const diffuseAvis = async (req, res) => {
  try {
    const avis = await Avis.findByPk(req.params.id, {
      include: [{ model: EvenementCorporate, as: 'evenement' }]
    });

    if (!avis) return res.status(404).json({ message: 'Avis non trouvé' });

    // 1. Generate Buffer (Reuse logic from download if possible, or just re-run)
    const cJson = avis.contenu_json || {};
    const [valeurs, references, articles] = await Promise.all([
      Valeur.findAll({ where: { id: cJson.valeurs || [] } }),
      ReferenceReglementaire.findAll({ where: { id: cJson.references || [] } }),
      Article.findAll({ where: { id: cJson.articles || [] } })
    ]);

    const templateData = {
      numero: avis.numero,
      date_generation: dayjs(avis.date_generation).format('DD/MM/YYYY'),
      evenement_nom: avis.evenement.nom,
      valeurs: valeurs.map(v => ({ ticker: v.ticker, libelle: v.libelle, code: v.code })),
      references: references.map(r => ({ type: r.type, contenu: r.contenu })),
      articles: articles.map(a => ({ ordre: a.ordre, contenu_fr: a.contenu_fr }))
      // Skipping calendar for summary diffusion, but can be added
    };

    const buffer = await docGenerator.generateDocument('avis_template_fr.docx', templateData);

    // 2. Find Diffusion List
    const list = await ListeDiffusion.findOne({
      where: { evenement_id: avis.evenement_id },
      include: [{ model: Destinataire, as: 'destinataires' }]
    });

    if (!list || !list.destinataires || list.destinataires.length === 0) {
      return res.status(400).json({ message: 'Aucune liste de diffusion trouvée pour cet événement' });
    }

    // 3. Send Email
    await emailService.diffuseDocument(list.destinataires, 'Avis', avis.numero, buffer);

    // 4. Update Status
    await avis.update({ statut: 'diffuse' });

    res.json({ message: 'Avis diffusé avec succès' });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur lors de la diffusion' });
  }
};

const generateCalendarPreview = async (req, res) => {
  try {
    const { calendrier_type_id, date_reference_j } = req.body;
    
    if (!calendrier_type_id || !date_reference_j) {
      return res.status(400).json({ message: 'calendrier_type_id et date_reference_j sont requis' });
    }

    const calType = await CalendriersType.findByPk(calendrier_type_id, {
      include: [{ model: EtapeCalendrierType, as: 'etapes' }]
    });

    if (!calType) return res.status(404).json({ message: 'Calendrier type non trouvé' });

    const preview = await calendarEngine.calculateDates(calType.etapes || [], date_reference_j);
    res.json(preview);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur lors de la prévisualisation du calendrier' });
  }
};

const generateTrilingualAvis = async (req, res) => {
  try {
    const avis = await Avis.findByPk(req.params.id, {
      include: [
        { model: EvenementCorporate, as: 'evenement' }
      ]
    });

    if (!avis) return res.status(404).json({ message: 'Avis non trouvé' });

    const cJson = avis.contenu_json || {};
    const [valeurs, references, articles] = await Promise.all([
      Valeur.findAll({ where: { id: cJson.valeurs || [] } }),
      ReferenceReglementaire.findAll({ where: { id: cJson.references || [] } }),
      Article.findAll({ where: { id: cJson.articles || [] } })
    ]);

    // Construct raw dynamic fields injected right into the template
    const dynamicFields = typeof cJson === 'object' ? cJson : {};

    const templateData = {
      numero: avis.numero,
      date_generation: dayjs(avis.date_generation).format('DD/MM/YYYY'),
      evenement_nom: avis.evenement.nom,
      valeurs: valeurs.map(v => ({ ticker: v.ticker, libelle: v.libelle, code: v.code })),
      references: references.map(r => ({ type: r.type, contenu: r.contenu })),
      articles: articles.map(a => ({ ordre: a.ordre, contenu_fr: a.contenu_fr })),
      ...dynamicFields
    };

    const buffers = await docGenerator.generateAllLanguages('avis_template', templateData);
    
    // Write buffers to disk (ensure uploads directory exists)
    const uploadsDir = path.resolve(__dirname, '../../../uploads');
    if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

    const paths = {};
    for (const lang of ['fr', 'ar', 'en']) {
      if (buffers[lang]) {
        const filePath = path.join(uploadsDir, `Avis_${avis.numero}_${lang}.docx`);
        fs.writeFileSync(filePath, buffers[lang]);
        paths[`path_${lang}`] = `/uploads/Avis_${avis.numero}_${lang}.docx`;
      }
    }

    await avis.update({
      path_fr: paths.path_fr || avis.path_fr,
      path_ar: paths.path_ar || avis.path_ar,
      path_en: paths.path_en || avis.path_en,
      statut: 'valide'
    });

    res.json({ message: 'Documents générés avec succès', paths });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur lors de la génération trilingue' });
  }
};

module.exports = {
  getAvis, getAvisById, createAvis, updateAvis, deleteAvis, generateCalendarPreview, downloadAvis, diffuseAvis, generateTrilingualAvis
};
