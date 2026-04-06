const express = require('express');
const router = express.Router();
const { 
  getDestinataires, createDestinataire, updateDestinataire, deleteDestinataire,
  getAlertConfig, updateAlertConfig
} = require('../controllers/destinataireController');
const { protect, restrictTo } = require('../middleware/authMiddleware');
const { auditLogger } = require('../middleware/auditMiddleware');

router.use(protect);

router.get('/', getDestinataires);
router.post('/', restrictTo('admin', 'gestionnaire'), auditLogger('Destinataire'), createDestinataire);
router.put('/:id', restrictTo('admin', 'gestionnaire'), auditLogger('Destinataire'), updateDestinataire);
router.delete('/:id', restrictTo('admin', 'gestionnaire'), auditLogger('Destinataire'), deleteDestinataire);

router.get('/:id/alertes', getAlertConfig);
router.put('/:id/alertes', restrictTo('admin', 'gestionnaire'), auditLogger('DestinataireAlerte'), updateAlertConfig);

module.exports = router;
