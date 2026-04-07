const express = require('express');
const router = express.Router();
const { 
  getAvis, getAvisById, createAvis, updateAvis, deleteAvis, generateCalendarPreview,
  downloadAvis, diffuseAvis, generateTrilingualAvis
} = require('../controllers/avisController');
const { protect, restrictTo } = require('../middleware/authMiddleware');
const { auditLogger } = require('../middleware/auditMiddleware');

router.use(protect);

router.get('/', getAvis);
router.get('/:id', getAvisById);

router.post('/', restrictTo('admin', 'gestionnaire'), auditLogger('Avis'), createAvis);
router.put('/:id', restrictTo('admin', 'gestionnaire'), auditLogger('Avis'), updateAvis);
router.delete('/:id', restrictTo('admin', 'gestionnaire'), auditLogger('Avis'), deleteAvis);

router.get('/:id/download', downloadAvis);
router.post('/:id/generate', restrictTo('admin', 'gestionnaire'), generateTrilingualAvis);
router.post('/:id/diffuse', restrictTo('admin', 'gestionnaire'), diffuseAvis);
router.post('/generate-calendar', restrictTo('admin', 'gestionnaire'), generateCalendarPreview);

module.exports = router;
