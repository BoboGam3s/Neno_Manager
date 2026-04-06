'use strict';
const { JourFerie } = require('../models');
const { Op } = require('sequelize');
const dayjs = require('dayjs');

/**
 * Utility for business day calculations skipping weekends and public holidays
 */
class BusinessDayEngine {
  /**
   * Checks if a date is a business day
   * @param {string|Date} date - Date to check (YYYY-MM-DD)
   * @returns {Promise<boolean>}
   */
  async isBusinessDay(dateInput) {
    const d = dayjs(dateInput);
    if (!d.isValid()) return false;

    const day = d.day();
    // 0 = Sunday, 6 = Saturday in dayjs
    if (day === 0 || day === 6) return false;

    const dateStr = d.format('YYYY-MM-DD');
    
    // Check if it's a public holiday in DB
    const holiday = await JourFerie.findOne({
      where: { date: dateStr }
    });

    return !holiday;
  }

  /**
   * Adds business days to a date
   * @param {string|Date} baseDate - Start date
   * @param {number} offset - Number of business days to add (can be negative)
   * @returns {Promise<string>} - YYYY-MM-DD
   */
  async addBusinessDays(baseDate, offset) {
    let d = dayjs(baseDate);
    let remaining = Math.abs(offset);
    const direction = offset >= 0 ? 1 : -1;

    while (remaining > 0) {
      d = d.add(direction, 'day');
      if (await this.isBusinessDay(d)) {
        remaining--;
      }
    }

    return d.format('YYYY-MM-DD');
  }

  /**
   * Returns the count of business days between two dates (inclusive)
   * @param {string|Date} startDate 
   * @param {string|Date} endDate 
   * @returns {Promise<number>}
   */
  async getBusinessDaysBetween(startDate, endDate) {
    let start = dayjs(startDate);
    let end = dayjs(endDate);
    if (start.isAfter(end)) [start, end] = [end, start];

    let count = 0;
    let curr = start;
    while (curr.isBefore(end) || curr.isSame(end, 'day')) {
      if (await this.isBusinessDay(curr)) {
        count++;
      }
      curr = curr.add(1, 'day');
    }
    return count;
  }
}

module.exports = new BusinessDayEngine();
