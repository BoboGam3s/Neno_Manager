'use strict';
const { CalendriersType, EtapeCalendrierType } = require('../models');
const businessDays = require('./businessDays');

class CalendarEngine {
  /**
   * Generates step dates for a calendar instance based on a template and reference date
   * @param {number} templateId 
   * @param {string} referenceDateJ - The reference date "J" (YYYY-MM-DD)
   * @returns {Promise<Array>} - List of step objects with calculated dates
   */
  async generateSteps(templateId, referenceDateJ) {
    const template = await CalendriersType.findByPk(templateId, {
      include: [{ model: EtapeCalendrierType, as: 'etapes' }]
    });

    if (!template) throw new Error('Template not found');

    // Sort steps by order
    const steps = template.etapes.sort((a, b) => a.ordre - b.ordre);
    const instanceSteps = [];

    for (const stepType of steps) {
      // Calculate date: J + offset_jours business days
      const calculatedDate = await businessDays.addBusinessDays(referenceDateJ, stepType.offset_jours);
      
      instanceSteps.push({
        etape_type_id: stepType.id,
        libelle: stepType.libelle,
        ordre: stepType.ordre,
        date_calculee: calculatedDate,
        date_forcee: null, // User can override later if allowed
        is_locked: stepType.type_date === 'calc_non_modif',
        has_rappel: stepType.has_rappel,
        type_date: stepType.type_date
      });
    }

    return instanceSteps;
  }

  /**
   * Calculates dates for an array of steps.
   * @param {Array} etapes - array of EtapeCalendrierType
   * @param {string} referenceDateJ
   */
  async calculateDates(etapes, referenceDateJ) {
    const steps = [...etapes].sort((a, b) => a.ordre - b.ordre);
    const instanceSteps = [];

    for (const stepType of steps) {
      const calculatedDate = await businessDays.addBusinessDays(referenceDateJ, stepType.offset_jours || 0);
      
      instanceSteps.push({
        etape_type_id: stepType.id,
        libelle: stepType.libelle,
        ordre: stepType.ordre,
        date_calculee: calculatedDate,
        date_forcee: null,
        is_locked: stepType.type_date === 'calc_non_modif',
        has_rappel: stepType.has_rappel,
        type_date: stepType.type_date
      });
    }

    return instanceSteps;
  }

  /**
   * Validates updated steps against business rules
   * @param {Array} steps - The updated steps from the user
   * @param {Array} originalSteps - The original calculated steps
   * @returns {Object} - { isValid: boolean, errors: Array }
   */
  async validateSteps(steps, originalSteps) {
    const errors = [];
    
    for (const step of steps) {
      const original = originalSteps.find(s => s.etape_type_id === step.etape_type_id) || {};
      
      // 1. Check if non-modifiable steps were changed
      if (original.is_locked && step.date_forcee && step.date_forcee !== original.date_calculee) {
        errors.push(`L'étape "${step.libelle}" est non modifiable.`);
      }

      // 2. Check if forced date is a business day
      if (step.date_forcee) {
        const isOpen = await businessDays.isBusinessDay(step.date_forcee);
        if (!isOpen) {
          errors.push(`La date forcée pour "${step.libelle}" (${step.date_forcee}) n'est pas un jour ouvré.`);
        }
      }
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }
}

module.exports = new CalendarEngine();
