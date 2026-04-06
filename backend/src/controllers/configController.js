const { 
  ReferenceReglementaire, Article, Valeur, JourFerie, 
  CodeIso, CalendriersType, EtapeCalendrierType 
} = require('../models');

// Generic Factory or separate controllers?
// For now, let's keep them explicit as the requirements might diverge (e.g. Article needs FR/AR/EN handling)

// --- REFERENCE ---
const getReferences = async (req, res) => {
  const refs = await ReferenceReglementaire.findAll({ where: { evenement_id: req.query.evenement_id || null } });
  res.json(refs);
};

const createReference = async (req, res) => {
  const ref = await ReferenceReglementaire.create(req.body);
  res.status(201).json(ref);
};

const updateReference = async (req, res) => {
  const item = await ReferenceReglementaire.findByPk(req.params.id);
  if (item) {
    await item.update(req.body);
    res.json(item);
  } else res.status(404).send();
};

const deleteReference = async (req, res) => {
  const item = await ReferenceReglementaire.findByPk(req.params.id);
  if (item) {
    await item.destroy();
    res.json({ message: 'Deleted' });
  } else res.status(404).send();
};

// --- ARTICLE ---
const getArticles = async (req, res) => {
  const articles = await Article.findAll({ 
    where: req.query.evenement_id ? { evenement_id: req.query.evenement_id } : {},
    order: [['ordre', 'ASC']]
  });
  res.json(articles);
};

const createArticle = async (req, res) => {
  const article = await Article.create(req.body);
  res.status(201).json(article);
};

const updateArticle = async (req, res) => {
  const item = await Article.findByPk(req.params.id);
  if (item) {
    await item.update(req.body);
    res.json(item);
  } else res.status(404).send();
};

const deleteArticle = async (req, res) => {
  const item = await Article.findByPk(req.params.id);
  if (item) {
    await item.destroy();
    res.json({ message: 'Deleted' });
  } else res.status(404).send();
};

// --- VALEUR ---
const getValeurs = async (req, res) => {
  const valeurs = await Valeur.findAll();
  res.json(valeurs);
};

const createValeur = async (req, res) => {
  const valeur = await Valeur.create(req.body);
  res.status(201).json(valeur);
};

const updateValeur = async (req, res) => {
  const item = await Valeur.findByPk(req.params.id);
  if (item) {
    await item.update(req.body);
    res.json(item);
  } else res.status(404).send();
};

const deleteValeur = async (req, res) => {
  const item = await Valeur.findByPk(req.params.id);
  if (item) {
    await item.destroy();
    res.json({ message: 'Deleted' });
  } else res.status(404).send();
};

// --- JOUR FERIE ---
const getJoursFeries = async (req, res) => {
  const jours = await JourFerie.findAll();
  res.json(jours);
};

const createJourFerie = async (req, res) => {
  const jour = await JourFerie.create(req.body);
  res.status(201).json(jour);
};

const updateJourFerie = async (req, res) => {
  const item = await JourFerie.findByPk(req.params.id);
  if (item) {
    await item.update(req.body);
    res.json(item);
  } else res.status(404).send();
};

const deleteJourFerie = async (req, res) => {
  const item = await JourFerie.findByPk(req.params.id);
  if (item) {
    await item.destroy();
    res.json({ message: 'Deleted' });
  } else res.status(404).send();
};

// --- CODE ISO ---
const getCodesIso = async (req, res) => {
  const codes = await CodeIso.findAll({ where: req.query.evenement_id ? { evenement_id: req.query.evenement_id } : {} });
  res.json(codes);
};

const createCodeIso = async (req, res) => {
  const code = await CodeIso.create(req.body);
  res.status(201).json(code);
};

const updateCodeIso = async (req, res) => {
  const item = await CodeIso.findByPk(req.params.id);
  if (item) {
    await item.update(req.body);
    res.json(item);
  } else res.status(404).send();
};

const deleteCodeIso = async (req, res) => {
  const item = await CodeIso.findByPk(req.params.id);
  if (item) {
    await item.destroy();
    res.json({ message: 'Deleted' });
  } else res.status(404).send();
};

// --- CALENDRIER TYPE ---
const getCalendriersTypes = async (req, res) => {
  const list = await CalendriersType.findAll({ 
    where: req.query.evenement_id ? { evenement_id: req.query.evenement_id } : {},
    include: [{ model: EtapeCalendrierType, as: 'etapes' }]
  });
  res.json(list);
};

const createCalendrierType = async (req, res) => {
  const { etapes, ...rest } = req.body;
  const cal = await CalendriersType.create(rest);
  if (etapes && etapes.length > 0) {
    for (const etape of etapes) {
      await EtapeCalendrierType.create({ ...etape, calendrier_type_id: cal.id });
    }
  }
  const fullCal = await CalendriersType.findByPk(cal.id, { include: [{ model: EtapeCalendrierType, as: 'etapes' }] });
  res.status(201).json(fullCal);
};

const updateCalendrierType = async (req, res) => {
  const { etapes, ...rest } = req.body;
  const cal = await CalendriersType.findByPk(req.params.id);
  if (cal) {
    await cal.update(rest);
    if (etapes) {
      // Simplistic: delete all and recreate
      await EtapeCalendrierType.destroy({ where: { calendrier_type_id: cal.id } });
      for (const etape of etapes) {
        await EtapeCalendrierType.create({ ...etape, calendrier_type_id: cal.id });
      }
    }
    const fullCal = await CalendriersType.findByPk(cal.id, { include: [{ model: EtapeCalendrierType, as: 'etapes' }] });
    res.json(fullCal);
  } else res.status(404).send();
};

const deleteCalendrierType = async (req, res) => {
  const cal = await CalendriersType.findByPk(req.params.id);
  if (cal) {
    await EtapeCalendrierType.destroy({ where: { calendrier_type_id: cal.id } });
    await cal.destroy();
    res.json({ message: 'Deleted' });
  } else res.status(404).send();
};

module.exports = {
  getReferences, createReference, updateReference, deleteReference,
  getArticles, createArticle, updateArticle, deleteArticle,
  getValeurs, createValeur, updateValeur, deleteValeur,
  getJoursFeries, createJourFerie, updateJourFerie, deleteJourFerie,
  getCodesIso, createCodeIso, updateCodeIso, deleteCodeIso,
  getCalendriersTypes, createCalendrierType, updateCalendrierType, deleteCalendrierType
};
