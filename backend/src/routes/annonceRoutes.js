const express = require('express');
const router = express.Router();
const { 
  getAnnonces, getAnnonceById, createAnnonce, updateAnnonce, deleteAnnonce,
  downloadAnnonce, diffuseAnnonce, generateTrilingualAnnonce
} = require('../controllers/annonceController');
const { protect, restrictTo } = require('../middleware/authMiddleware');
const { auditLogger } = require('../middleware/auditMiddleware');

router.use(protect);

router.get('/', getAnnonces);
router.get('/:id', getAnnonceById);

router.post('/', restrictTo('admin', 'gestionnaire'), auditLogger('Annonce'), createAnnonce);
router.put('/:id', restrictTo('admin', 'gestionnaire'), auditLogger('Annonce'), updateAnnonce);
router.delete('/:id', restrictTo('admin', 'gestionnaire'), auditLogger('Annonce'), deleteAnnonce);
router.get('/:id/download', downloadAnnonce);
router.post('/:id/generate', restrictTo('admin', 'gestionnaire'), generateTrilingualAnnonce);
router.post('/:id/diffuse', restrictTo('admin', 'gestionnaire'), diffuseAnnonce);

module.exports = router;
