'use strict';
const { ListeDiffusion, Destinataire, ListeDiffusionDestinataire, EvenementCorporate } = require('../models');

const getListes = async (req, res) => {
  try {
    const list = await ListeDiffusion.findAll({
      include: [
        { model: EvenementCorporate, as: 'evenement' },
        { model: Destinataire, as: 'destinataires' }
      ]
    });
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const createListe = async (req, res) => {
  try {
    const { evenement_id, type_operation, destinataireIds } = req.body;
    const item = await ListeDiffusion.create({ evenement_id, type_operation });
    
    if (destinataireIds && destinataireIds.length > 0) {
      for (const dId of destinataireIds) {
        await ListeDiffusionDestinataire.create({ liste_id: item.id, destinataire_id: dId });
      }
    }

    const fullItem = await ListeDiffusion.findByPk(item.id, {
      include: [{ model: Destinataire, as: 'destinataires' }]
    });
    res.status(201).json(fullItem);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const updateListe = async (req, res) => {
  try {
    const item = await ListeDiffusion.findByPk(req.params.id);
    if (!item) return res.status(404).send();

    const { evenement_id, type_operation, destinataireIds } = req.body;
    await item.update({ evenement_id, type_operation });

    if (destinataireIds) {
      await ListeDiffusionDestinataire.destroy({ where: { liste_id: item.id } });
      for (const dId of destinataireIds) {
        await ListeDiffusionDestinataire.create({ liste_id: item.id, destinataire_id: dId });
      }
    }

    const fullItem = await ListeDiffusion.findByPk(item.id, {
      include: [{ model: Destinataire, as: 'destinataires' }]
    });
    res.json(fullItem);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const deleteListe = async (req, res) => {
  try {
    const item = await ListeDiffusion.findByPk(req.params.id);
    if (item) {
      await ListeDiffusionDestinataire.destroy({ where: { liste_id: item.id } });
      await item.destroy();
      res.json({ message: 'Deleted' });
    } else res.status(404).send();
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getListes, createListe, updateListe, deleteListe
};
