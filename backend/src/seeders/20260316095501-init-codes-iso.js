'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    const codesIso = [
      // Avis (Prefix: ENR.GOFIM.XXX.1)
      { id: 1, type: 'avis', prefixe: 'ENR.GOFIM.', code: 171, evenement_id: 1 },
      { id: 2, type: 'avis', prefixe: 'ENR.GOFIM.', code: 172, evenement_id: 2 },
      { id: 3, type: 'avis', prefixe: 'ENR.GOFIM.', code: 173, evenement_id: 3 },
      { id: 4, type: 'avis', prefixe: 'ENR.GOFIM.', code: 174, evenement_id: 4 },
      { id: 5, type: 'avis', prefixe: 'ENR.GOFIM.', code: 175, evenement_id: 5 },
      { id: 6, type: 'avis', prefixe: 'ENR.GOFIM.', code: 176, evenement_id: 6 },
      { id: 7, type: 'avis', prefixe: 'ENR.GOFIM.', code: 177, evenement_id: 7 },
      { id: 8, type: 'avis', prefixe: 'ENR.GOFIM.', code: 178, evenement_id: 8 },
      { id: 9, type: 'avis', prefixe: 'ENR.GOFIM.', code: 179, evenement_id: 9 },
      { id: 10, type: 'avis', prefixe: 'ENR.GOFIM.', code: 180, evenement_id: 10 },
      { id: 11, type: 'avis', prefixe: 'ENR.GOFIM.', code: 181, evenement_id: 11 },
      { id: 12, type: 'avis', prefixe: 'ENR.GOFIM.', code: 182, evenement_id: 12 },
      { id: 13, type: 'avis', prefixe: 'ENR.GOFIM.', code: 183, evenement_id: 13 },
      { id: 14, type: 'avis', prefixe: 'ENR.GOFIM.', code: 184, evenement_id: 14 },
      { id: 15, type: 'avis', prefixe: 'ENR.GOFIM.', code: 185, evenement_id: 15 },
      { id: 16, type: 'avis', prefixe: 'ENR.GOFIM.', code: 186, evenement_id: 16 },
      { id: 17, type: 'avis', prefixe: 'ENR.GOFIM.', code: 187, evenement_id: 17 },
      { id: 18, type: 'avis', prefixe: 'ENR.GOFIM.', code: 188, evenement_id: 18 },
      { id: 19, type: 'avis', prefixe: 'ENR.GOFIM.', code: 189, evenement_id: 19 },
      { id: 20, type: 'avis', prefixe: 'ENR.GOFIM.', code: 190, evenement_id: 20 },
      { id: 21, type: 'avis', prefixe: 'ENR.GOFIM.', code: 191, evenement_id: 21 },
      { id: 22, type: 'avis', prefixe: 'ENR.GOFIM.', code: 192, evenement_id: 22 },
      { id: 23, type: 'avis', prefixe: 'ENR.GOFIM.', code: 193, evenement_id: 23 },
      { id: 24, type: 'avis', prefixe: 'ENR.GOFIM.', code: 194, evenement_id: 24 },
      { id: 25, type: 'avis', prefixe: 'ENR.GOFIM.', code: 195, evenement_id: 25 },
      { id: 26, type: 'avis', prefixe: 'ENR.GOFIM.', code: 196, evenement_id: 26 },
      { id: 27, type: 'avis', prefixe: 'ENR.GOFIM.', code: 197, evenement_id: 27 },
      { id: 28, type: 'avis', prefixe: 'ENR.GOFIM.', code: 198, evenement_id: 28 },
      { id: 29, type: 'avis', prefixe: 'ENR.GOFIM.', code: 199, evenement_id: 29 },
      { id: 30, type: 'avis', prefixe: 'ENR.GOFIM.', code: 200, evenement_id: 30 },
      { id: 31, type: 'avis', prefixe: 'ENR.GOFIM.', code: 201, evenement_id: 31 },
      { id: 32, type: 'avis', prefixe: 'ENR.GOFIM.', code: 202, evenement_id: 32 },
      { id: 33, type: 'avis', prefixe: 'ENR.GOFIM.', code: 203, evenement_id: 34 },
      { id: 34, type: 'avis', prefixe: 'ENR.GOFIM.', code: 204, evenement_id: 35 },
      { id: 35, type: 'avis', prefixe: 'ENR.GOFIM.', code: 205, evenement_id: 36 },
      { id: 36, type: 'avis', prefixe: 'ENR.GOFIM.', code: 206, evenement_id: 38 },
      { id: 37, type: 'avis', prefixe: 'ENR.GOFIM.', code: 207, evenement_id: 39 },
      { id: 38, type: 'avis', prefixe: 'ENR.GOFIM.', code: 208, evenement_id: 40 },
      { id: 39, type: 'avis', prefixe: 'ENR.GOFIM.', code: 209, evenement_id: 41 },
      { id: 40, type: 'avis', prefixe: 'ENR.GOFIM.', code: 210, evenement_id: 44 },
      { id: 41, type: 'avis', prefixe: 'ENR.GOFIM.', code: 211, evenement_id: 45 },

      // Annonces (Prefix: ENR.GOFIM.XXX.1)
      { id: 42, type: 'annonce', prefixe: 'ENR.GOFIM.', code: 212, evenement_id: 1 },
      { id: 43, type: 'annonce', prefixe: 'ENR.GOFIM.', code: 213, evenement_id: 11 },
      { id: 44, type: 'annonce', prefixe: 'ENR.GOFIM.', code: 214, evenement_id: 12 },
      { id: 45, type: 'annonce', prefixe: 'ENR.GOFIM.', code: 215, evenement_id: 13 },
      { id: 46, type: 'annonce', prefixe: 'ENR.GOFIM.', code: 216, evenement_id: 14 },
      { id: 47, type: 'annonce', prefixe: 'ENR.GOFIM.', code: 217, evenement_id: 24 },
      { id: 48, type: 'annonce', prefixe: 'ENR.GOFIM.', code: 218, evenement_id: 25 },
      { id: 49, type: 'annonce', prefixe: 'ENR.GOFIM.', code: 219, evenement_id: 26 },
      { id: 50, type: 'annonce', prefixe: 'ENR.GOFIM.', code: 220, evenement_id: 27 },
      { id: 51, type: 'annonce', prefixe: 'ENR.GOFIM.', code: 221, evenement_id: 28 },
      { id: 52, type: 'annonce', prefixe: 'ENR.GOFIM.', code: 222, evenement_id: 29 },
      { id: 53, type: 'annonce', prefixe: 'ENR.GOFIM.', code: 223, evenement_id: 30 },
      { id: 54, type: 'annonce', prefixe: 'ENR.GOFIM.', code: 224, evenement_id: 31 },
      { id: 55, type: 'annonce', prefixe: 'ENR.GOFIM.', code: 225, evenement_id: 33 },
      { id: 56, type: 'annonce', prefixe: 'ENR.GOFIM.', code: 226, evenement_id: 34 },
      { id: 57, type: 'annonce', prefixe: 'ENR.GOFIM.', code: 227, evenement_id: 35 },
      { id: 58, type: 'annonce', prefixe: 'ENR.GOFIM.', code: 228, evenement_id: 36 }, // Shared code 228
      { id: 59, type: 'annonce', prefixe: 'ENR.GOFIM.', code: 228, evenement_id: 42 }, // Shared code 228
      { id: 60, type: 'annonce', prefixe: 'ENR.GOFIM.', code: 228, evenement_id: 43 }, // Shared code 228
      { id: 61, type: 'annonce', prefixe: 'ENR.GOFIM.', code: 228, evenement_id: 46 }  // Shared code 228
    ].map(c => ({ 
      id: c.id,
      code: c.code.toString(),
      prefixe: c.prefixe,
      type: c.type,
      evenement_id: c.evenement_id,
      createdAt: new Date(), 
      updatedAt: new Date() 
    }));
    
    await queryInterface.bulkInsert('CodeIsos', codesIso, {});
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('CodeIsos', null, {});
  }
};
