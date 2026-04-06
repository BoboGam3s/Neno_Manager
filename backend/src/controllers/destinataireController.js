'use strict';
const { Destinataire, DestinataireAlerte, EvenementCorporate } = require('../models');

const getDestinataires = async (req, res) => {
  try {
    const list = await Destinataire.findAll({ order: [['nom', 'ASC']] });
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const createDestinataire = async (req, res) => {
  try {
    const item = await Destinataire.create(req.body);
    res.status(201).json(item);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const updateDestinataire = async (req, res) => {
  try {
    const item = await Destinataire.findByPk(req.params.id);
    if (!item) return res.status(404).send();
    await item.update(req.body);
    res.json(item);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const deleteDestinataire = async (req, res) => {
  try {
    const item = await Destinataire.findByPk(req.params.id);
    if (item) {
      await item.destroy();
      res.json({ message: 'Deleted' });
    } else res.status(404).send();
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getAlertConfig = async (req, res) => {
  try {
    const { id } = req.params;
    const config = await DestinataireAlerte.findAll({ 
      where: { destinataire_id: id },
      include: [{ model: EvenementCorporate, as: 'evenement', attributes: ['id', 'nom', 'code'] }]
    });
    res.json(config);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateAlertConfig = async (req, res) => {
  try {
    const { id } = req.params;
    const { alerts } = req.body; // Array of { evenement_id, alert_avis, alert_ost, alert_calendrier }
    
    for (const alert of alerts) {
      await DestinataireAlerte.upsert({
        destinataire_id: id,
        evenement_id: alert.evenement_id,
        alert_avis: alert.alert_avis || false,
        alert_ost: alert.alert_ost || false,
        alert_calendrier: alert.alert_calendrier || false
      });
    }
    res.json({ message: 'Configuration updated successfully' });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

module.exports = {
  getDestinataires, createDestinataire, updateDestinataire, deleteDestinataire,
  getAlertConfig, updateAlertConfig
};
