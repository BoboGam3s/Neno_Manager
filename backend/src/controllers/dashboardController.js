'use strict';
const { Avis, Annonce, EvenementCorporate, CalendrierInstance, sequelize } = require('../models');
const { Op } = require('sequelize');
const dayjs = require('dayjs');

const getDashboardStats = async (req, res) => {
  try {
    // 1. Global counts
    const avisCount = await Avis.count();
    const annonceCount = await Annonce.count();
    const eventsCount = await EvenementCorporate.count();

    // 2. Active Calendars (cloture is null or future)
    const activeInstances = await CalendrierInstance.findAll({
      include: [
        { model: Avis, as: 'avis', include: [{ model: EvenementCorporate, as: 'evenement' }] },
        { model: Annonce, as: 'annonce', include: [{ model: EvenementCorporate, as: 'evenement' }] }
      ],
      limit: 50
    });

    // Extract steps for calendar view and upcoming alerts
    let allSteps = [];
    const today = dayjs().startOf('day');
    const nextWeek = dayjs().add(7, 'day').endOf('day');

    for (const inst of activeInstances) {
      if (!inst.steps_data) continue;
      const steps = typeof inst.steps_data === 'string' ? JSON.parse(inst.steps_data) : inst.steps_data;
      if (!Array.isArray(steps)) continue;
      
      let docRef = inst.avis ? inst.avis.numero_avis : (inst.annonce ? inst.annonce.numero_annonce : 'Inconnu');
      let eventName = inst.avis?.evenement?.nom || inst.annonce?.evenement?.nom || 'Inconnu';

      for (const s of steps) {
        allSteps.push({
          id: `${inst.id}-${s.label}`,
          title: `${eventName} - ${s.label} (${docRef})`,
          date: s.date || s.targetDate, // Handle both naming conventions if any
          completed: s.completed,
          rappel: s.rappel
        });
      }
    }

    // Filter upcoming alerts (J, J+1, to J+7)
    const upcomingAlerts = allSteps.filter(s => {
      if (!s.rappel || !s.date) return false;
      const d = dayjs(s.date);
      return d.isValid() && d.isAfter(today.subtract(1, 'second')) && d.isBefore(nextWeek);
    }).sort((a,b) => dayjs(a.date).diff(dayjs(b.date)));

    // 3. Charts Data (Avis/Annonces per generated date)
    // Simplify by grouping by status for now
    let avisByStatus = [];
    try {
      avisByStatus = await Avis.findAll({
        attributes: ['status', [sequelize.fn('COUNT', sequelize.col('id')), 'count']],
        group: ['status'],
        raw: true
      });
    } catch (e) { console.error('Avis count fail', e); }

    let annoncesByStatus = [];
    try {
      annoncesByStatus = await Annonce.findAll({
        attributes: ['status', [sequelize.fn('COUNT', sequelize.col('id')), 'count']],
        group: ['status'],
        raw: true
      });
    } catch (e) { console.error('Annonce count fail', e); }

    res.json({
      counts: { avis: avisCount, annonces: annonceCount, events: eventsCount },
      upcomingAlerts,
      calendarSteps: allSteps, // Can be used for a full calendar view
      charts: {
        avisByStatus,
        annoncesByStatus
      }
    });

  } catch (err) {
    console.error('DASHBOARD ERROR:', err);
    // Write to a temporary file so we can read it reliably
    require('fs').writeFileSync('./dashboard_error.log', err.stack);
    res.status(500).json({ message: err.message, stack: err.stack });
  }
};

module.exports = { getDashboardStats };
