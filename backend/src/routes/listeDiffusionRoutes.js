const express = require('express');
const router = express.Router();
const { 
  getListes, createListe, updateListe, deleteListe 
} = require('../controllers/listeDiffusionController');
const { protect, restrictTo } = require('../middleware/authMiddleware');
const { auditLogger } = require('../middleware/auditMiddleware');

router.use(protect);

router.get('/', getListes);
router.post('/', restrictTo('admin', 'gestionnaire'), auditLogger('ListeDiffusion'), createListe);
router.put('/:id', restrictTo('admin', 'gestionnaire'), auditLogger('ListeDiffusion'), updateListe);
router.delete('/:id', restrictTo('admin', 'gestionnaire'), auditLogger('ListeDiffusion'), deleteListe);

module.exports = router;
