const express = require('express');
const router = express.Router();
const { 
  getEvenements, 
  getEvenementById, 
  createEvenement, 
  updateEvenement, 
  deleteEvenement 
} = require('../controllers/evenementController');
const { protect, restrictTo } = require('../middleware/authMiddleware');
const { auditLogger } = require('../middleware/auditMiddleware');

router.use(protect);

router.get('/', getEvenements);
router.get('/:id', getEvenementById);

// Mutations restricted to Admin/Gestionnaire
router.post('/', restrictTo('admin', 'gestionnaire'), auditLogger('EvenementCorporate'), createEvenement);
router.put('/:id', restrictTo('admin', 'gestionnaire'), auditLogger('EvenementCorporate'), updateEvenement);
router.delete('/:id', restrictTo('admin', 'gestionnaire'), auditLogger('EvenementCorporate'), deleteEvenement);

module.exports = router;
