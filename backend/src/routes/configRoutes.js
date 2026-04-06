const express = require('express');
const router = express.Router();
const { 
  getReferences, createReference, updateReference, deleteReference,
  getArticles, createArticle, updateArticle, deleteArticle,
  getValeurs, createValeur, updateValeur, deleteValeur,
  getJoursFeries, createJourFerie, updateJourFerie, deleteJourFerie,
  getCodesIso, createCodeIso, updateCodeIso, deleteCodeIso,
  getCalendriersTypes, createCalendrierType, updateCalendrierType, deleteCalendrierType
} = require('../controllers/configController');
const { protect, restrictTo } = require('../middleware/authMiddleware');
const { auditLogger } = require('../middleware/auditMiddleware');

router.use(protect);

// References
router.get('/references', getReferences);
router.post('/references', restrictTo('admin', 'gestionnaire'), auditLogger('ReferenceReglementaire'), createReference);
router.put('/references/:id', restrictTo('admin', 'gestionnaire'), auditLogger('ReferenceReglementaire'), updateReference);
router.delete('/references/:id', restrictTo('admin', 'gestionnaire'), auditLogger('ReferenceReglementaire'), deleteReference);

// Articles
router.get('/articles', getArticles);
router.post('/articles', restrictTo('admin', 'gestionnaire'), auditLogger('Article'), createArticle);
router.put('/articles/:id', restrictTo('admin', 'gestionnaire'), auditLogger('Article'), updateArticle);
router.delete('/articles/:id', restrictTo('admin', 'gestionnaire'), auditLogger('Article'), deleteArticle);

// Valeurs
router.get('/valeurs', getValeurs);
router.post('/valeurs', restrictTo('admin', 'gestionnaire'), auditLogger('Valeur'), createValeur);
router.put('/valeurs/:id', restrictTo('admin', 'gestionnaire'), auditLogger('Valeur'), updateValeur);
router.delete('/valeurs/:id', restrictTo('admin', 'gestionnaire'), auditLogger('Valeur'), deleteValeur);

// Jours Feries
router.get('/jours-feries', getJoursFeries);
router.post('/jours-feries', restrictTo('admin', 'gestionnaire'), auditLogger('JourFerie'), createJourFerie);
router.put('/jours-feries/:id', restrictTo('admin', 'gestionnaire'), auditLogger('JourFerie'), updateJourFerie);
router.delete('/jours-feries/:id', restrictTo('admin', 'gestionnaire'), auditLogger('JourFerie'), deleteJourFerie);

// Codes ISO
router.get('/codes-iso', getCodesIso);
router.post('/codes-iso', restrictTo('admin', 'gestionnaire'), auditLogger('CodeIso'), createCodeIso);
router.put('/codes-iso/:id', restrictTo('admin', 'gestionnaire'), auditLogger('CodeIso'), updateCodeIso);
router.delete('/codes-iso/:id', restrictTo('admin', 'gestionnaire'), auditLogger('CodeIso'), deleteCodeIso);

// Calendriers Types
router.get('/calendriers-types', getCalendriersTypes);
router.post('/calendriers-types', restrictTo('admin', 'gestionnaire'), auditLogger('CalendriersType'), createCalendrierType);
router.put('/calendriers-types/:id', restrictTo('admin', 'gestionnaire'), auditLogger('CalendriersType'), updateCalendrierType);
router.delete('/calendriers-types/:id', restrictTo('admin', 'gestionnaire'), auditLogger('CalendriersType'), deleteCalendrierType);

module.exports = router;
