'use strict';
const CalendarEngine = require('../calendarEngine');
const { CalendriersType, EtapeCalendrierType } = require('../../models');
const businessDays = require('../businessDays');

// Mock the models and services
jest.mock('../../models', () => ({
  CalendriersType: {
    findByPk: jest.fn()
  },
  EtapeCalendrierType: {}
}));

jest.mock('../businessDays', () => ({
  addBusinessDays: jest.fn(),
  isBusinessDay: jest.fn()
}));

describe('CalendarEngine', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('generateSteps', () => {
    it('should calculate dates for all steps in a template', async () => {
      const mockTemplate = {
        id: 1,
        etapes: [
          { id: 101, libelle: 'Etape 1', ordre: 1, offset_jours: 0, type_date: 'saisie', has_rappel: false },
          { id: 102, libelle: 'Etape 2', ordre: 2, offset_jours: 2, type_date: 'calc_modif', has_rappel: true }
        ]
      };

      CalendriersType.findByPk.mockResolvedValue(mockTemplate);
      businessDays.addBusinessDays.mockImplementation((date, offset) => {
        if (offset === 0) return Promise.resolve(date);
        if (offset === 2) return Promise.resolve('2026-03-24'); // Mar 24
        return Promise.resolve(date);
      });

      const result = await CalendarEngine.generateSteps(1, '2026-03-20'); // Fri 20

      expect(result).toHaveLength(2);
      expect(result[0].date_calculee).toBe('2026-03-20');
      expect(result[1].date_calculee).toBe('2026-03-24');
      expect(businessDays.addBusinessDays).toHaveBeenCalledTimes(2);
    });

    it('should throw error if template not found', async () => {
      CalendriersType.findByPk.mockResolvedValue(null);
      await expect(CalendarEngine.generateSteps(99, '2026-03-20')).rejects.toThrow('Template not found');
    });
  });

  describe('validateSteps', () => {
    it('should return errors for locked steps being changed', async () => {
      const originalSteps = [
        { etape_type_id: 1, libelle: 'Étape Bloquée', date_calculee: '2026-03-20', is_locked: true }
      ];
      const updatedSteps = [
        { etape_type_id: 1, libelle: 'Étape Bloquée', date_forcee: '2026-03-21' }
      ];

      const validation = await CalendarEngine.validateSteps(updatedSteps, originalSteps);
      expect(validation.isValid).toBe(false);
      expect(validation.errors[0]).toContain('est non modifiable');
    });

    it('should return errors if forced date is not a business day', async () => {
      const originalSteps = [
        { etape_type_id: 1, libelle: 'Etape libre', date_calculee: '2026-03-20', is_locked: false }
      ];
      const updatedSteps = [
        { etape_type_id: 1, libelle: 'Etape libre', date_forcee: '2026-03-22' } // Sunday
      ];

      businessDays.isBusinessDay.mockResolvedValue(false);

      const validation = await CalendarEngine.validateSteps(updatedSteps, originalSteps);
      expect(validation.isValid).toBe(false);
      expect(validation.errors[0]).toContain("n'est pas un jour ouvré");
    });
  });
});
