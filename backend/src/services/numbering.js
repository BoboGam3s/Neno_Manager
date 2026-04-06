'use strict';
const { Avis, Annonces } = require('../models');
const { Op } = require('sequelize');

class NumberingEngine {
  /**
   * Generates the next sequential number for an Avis or Annonce
   * @param {'AV'|'AN'} type - Type code
   * @returns {Promise<string>} - Formatted number (e.g. AV-001-2026)
   */
  async getNextNumber(type) {
    const year = new Date().getFullYear();
    const Model = type === 'AV' ? Avis : Annonces;
    const prefix = type;

    // Find the latest one for the current year
    const lastEntry = await Model.findOne({
      where: {
        numero: {
          [Op.like]: `${prefix}-%-${year}`
        }
      },
      order: [['id', 'DESC']]
    });

    let nextSeq = 1;
    if (lastEntry && lastEntry.numero) {
      // Parse current number: AV-NNN-YYYY
      const parts = lastEntry.numero.split('-');
      if (parts.length === 3) {
        const lastSeq = parseInt(parts[1], 10);
        if (!isNaN(lastSeq)) {
          nextSeq = lastSeq + 1;
        }
      }
    }

    const paddedSeq = nextSeq.toString().padStart(3, '0');
    return `${prefix}-${paddedSeq}-${year}`;
  }
}

module.exports = new NumberingEngine();
