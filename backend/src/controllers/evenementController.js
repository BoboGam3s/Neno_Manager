const { EvenementCorporate, EventCorporateConfig } = require('../models');

// Get all events
const getEvenements = async (req, res) => {
  try {
    const events = await EvenementCorporate.findAll({
      include: [{ model: EventCorporateConfig, as: 'config', required: false }]
    });
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get single event
const getEvenementById = async (req, res) => {
  try {
    const event = await EvenementCorporate.findByPk(req.params.id, {
      include: [{ model: EventCorporateConfig, as: 'config', required: false }]
    });
    if (event) {
      res.json(event);
    } else {
      res.status(404).json({ message: 'Event not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create event
const createEvenement = async (req, res) => {
  try {
    const event = await EvenementCorporate.create(req.body);
    res.status(201).json(event);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Update event
const updateEvenement = async (req, res) => {
  try {
    const event = await EvenementCorporate.findByPk(req.params.id);
    if (event) {
      await event.update(req.body);
      res.json(event);
    } else {
      res.status(404).json({ message: 'Event not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Delete event
const deleteEvenement = async (req, res) => {
  try {
    const event = await EvenementCorporate.findByPk(req.params.id);
    if (event) {
      await event.destroy();
      res.json({ message: 'Event deleted' });
    } else {
      res.status(404).json({ message: 'Event not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getEvenements,
  getEvenementById,
  createEvenement,
  updateEvenement,
  deleteEvenement
};
