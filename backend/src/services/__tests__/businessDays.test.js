'use strict';
const BusinessDayEngine = require('../businessDays');
const { JourFerie } = require('../../models');

// Mock the JourFerie model
jest.mock('../../models', () => ({
  JourFerie: {
    findOne: jest.fn()
  }
}));

describe('BusinessDayEngine', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('isBusinessDay', () => {
    it('should return false for Saturday', async () => {
      const isBus = await BusinessDayEngine.isBusinessDay('2026-03-21'); // Saturday
      expect(isBus).toBe(false);
    });

    it('should return false for Sunday', async () => {
      const isBus = await BusinessDayEngine.isBusinessDay('2026-03-22'); // Sunday
      expect(isBus).toBe(false);
    });

    it('should return false for a public holiday', async () => {
      JourFerie.findOne.mockResolvedValue({ id: 1, date: '2026-03-23' });
      const isBus = await BusinessDayEngine.isBusinessDay('2026-03-23');
      expect(isBus).toBe(false);
      expect(JourFerie.findOne).toHaveBeenCalled();
    });

    it('should return true for a regular business day', async () => {
      JourFerie.findOne.mockResolvedValue(null);
      const isBus = await BusinessDayEngine.isBusinessDay('2026-03-24'); // Tuesday
      expect(isBus).toBe(true);
    });
  });

  describe('addBusinessDays', () => {
    it('should add 1 business day correctly', async () => {
      // 2026-03-20 (Fri) + 1 business day = 2026-03-23 (Mon)
      // Mocking 2026-03-21 (Sat), 2026-03-22 (Sun) as non-business days (automatic)
      JourFerie.findOne.mockResolvedValue(null);
      
      const result = await BusinessDayEngine.addBusinessDays('2026-03-20', 1);
      expect(result).toBe('2026-03-23');
    });

    it('should skip holidays when adding business days', async () => {
      // 2026-03-20 (Fri) + 1 business day, but Mon 23 is holiday -> Tue 24
      JourFerie.findOne.mockImplementation(({ where }) => {
        if (where.date === '2026-03-23') return Promise.resolve({ id: 1 });
        return Promise.resolve(null);
      });

      const result = await BusinessDayEngine.addBusinessDays('2026-03-20', 1);
      expect(result).toBe('2026-03-24');
    });

    it('should handle negative offsets', async () => {
      // 2026-03-23 (Mon) - 1 business day = 2026-03-20 (Fri)
      JourFerie.findOne.mockResolvedValue(null);
      const result = await BusinessDayEngine.addBusinessDays('2026-03-23', -1);
      expect(result).toBe('2026-03-20');
    });
  });

  describe('getBusinessDaysBetween', () => {
    it('should count business days correctly', async () => {
      // 2026-03-20 (Fri) to 2026-03-24 (Tue)
      // Fri (1), Sat (0), Sun (0), Mon (1), Tue (1) = 3
      JourFerie.findOne.mockResolvedValue(null);
      const count = await BusinessDayEngine.getBusinessDaysBetween('2026-03-20', '2026-03-24');
      expect(count).toBe(3);
    });
  });
});
