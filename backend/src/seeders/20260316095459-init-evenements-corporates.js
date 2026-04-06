'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    const evenements = [
      { id: 1, numero: '1', nom: 'Introduction actions bourse', has_ost: true, has_avis: true, has_annonce: true, code_iso_avis: '171', code_iso_annonce: '212' },
      { id: 2, numero: '2', nom: 'Modif forme titre', has_ost: true, has_avis: true, has_annonce: false, code_iso_avis: '172', code_iso_annonce: null },
      { id: 3, numero: '3', nom: 'Changement raison sociale', has_ost: true, has_avis: true, has_annonce: false, code_iso_avis: '173', code_iso_annonce: null },
      { id: 4, numero: '4', nom: 'Contrat animation', has_ost: false, has_avis: true, has_annonce: false, code_iso_avis: '174', code_iso_annonce: null },
      { id: 5, numero: '5', nom: 'Actualisation animation', has_ost: false, has_avis: true, has_annonce: false, code_iso_avis: '175', code_iso_annonce: null },
      { id: 6, numero: '6', nom: 'Reclassement annuel', has_ost: true, has_avis: true, has_annonce: false, code_iso_avis: '176', code_iso_annonce: null },
      { id: 7, numero: '7', nom: 'Changement compartiment', has_ost: true, has_avis: true, has_annonce: false, code_iso_avis: '177', code_iso_annonce: null },
      { id: 8, numero: '8', nom: 'Radiation cote', has_ost: true, has_avis: true, has_annonce: false, code_iso_avis: '178', code_iso_annonce: null },
      { id: 9, numero: '9', nom: 'Suspension cotation', has_ost: false, has_avis: true, has_annonce: false, code_iso_avis: '179', code_iso_annonce: null },
      { id: 10, numero: '10', nom: 'Reprise cotation', has_ost: false, has_avis: true, has_annonce: false, code_iso_avis: '180', code_iso_annonce: null },
      { id: 11, numero: '11', nom: 'Augcap numéraire+DS', has_ost: true, has_avis: true, has_annonce: true, code_iso_avis: '181', code_iso_annonce: '213' },
      { id: 12, numero: '12', nom: 'Augcap numéraire-DS', has_ost: true, has_avis: true, has_annonce: true, code_iso_avis: '182', code_iso_annonce: '214' },
      { id: 13, numero: '13', nom: 'Augcap apport nature', has_ost: true, has_avis: true, has_annonce: true, code_iso_avis: '183', code_iso_annonce: '215' },
      { id: 14, numero: '14', nom: 'Augcap conv dividendes', has_ost: true, has_avis: true, has_annonce: true, code_iso_avis: '184', code_iso_annonce: '216' },
      { id: 15, numero: '15', nom: 'Augcap gratuite+DA coté', has_ost: true, has_avis: true, has_annonce: false, code_iso_avis: '185', code_iso_annonce: null },
      { id: 16, numero: '16', nom: 'Augcap gratuite-DA', has_ost: true, has_avis: true, has_annonce: false, code_iso_avis: '186', code_iso_annonce: null },
      { id: 17, numero: '17', nom: 'Augcap élévation VN', has_ost: true, has_avis: true, has_annonce: false, code_iso_avis: '187', code_iso_annonce: null },
      { id: 18, numero: '18', nom: 'Redcap réduct VN', has_ost: true, has_avis: true, has_annonce: false, code_iso_avis: '188', code_iso_annonce: null },
      { id: 19, numero: '19', nom: 'Redcap réduct nb titres', has_ost: true, has_avis: true, has_annonce: false, code_iso_avis: '189', code_iso_annonce: null },
      { id: 20, numero: '20', nom: 'Redcap annulation titres', has_ost: true, has_avis: true, has_annonce: false, code_iso_avis: '190', code_iso_annonce: null },
      { id: 21, numero: '21', nom: 'Regroupement actions', has_ost: true, has_avis: true, has_annonce: false, code_iso_avis: '191', code_iso_annonce: null },
      { id: 22, numero: '22', nom: 'Split', has_ost: true, has_avis: true, has_annonce: false, code_iso_avis: '192', code_iso_annonce: null },
      { id: 23, numero: '23', nom: 'Dividende espèces', has_ost: true, has_avis: true, has_annonce: false, code_iso_avis: '193', code_iso_annonce: null },
      { id: 24, numero: '24', nom: 'OPA', has_ost: true, has_avis: true, has_annonce: true, code_iso_avis: '194', code_iso_annonce: '217' },
      { id: 25, numero: '25', nom: 'OPE simple', has_ost: false, has_avis: true, has_annonce: true, code_iso_avis: '195', code_iso_annonce: '218' },
      { id: 26, numero: '26', nom: 'OPE augcap', has_ost: true, has_avis: true, has_annonce: true, code_iso_avis: '196', code_iso_annonce: '219' },
      { id: 27, numero: '27', nom: 'OPR', has_ost: true, has_avis: true, has_annonce: true, code_iso_avis: '197', code_iso_annonce: '220' },
      { id: 28, numero: '28', nom: 'OPV cession', has_ost: false, has_avis: true, has_annonce: true, code_iso_avis: '198', code_iso_annonce: '221' },
      { id: 29, numero: '29', nom: 'OPV augcap', has_ost: true, has_avis: true, has_annonce: true, code_iso_avis: '199', code_iso_annonce: '222' },
      { id: 30, numero: '30', nom: 'OPM échange simple', has_ost: false, has_avis: true, has_annonce: true, code_iso_avis: '200', code_iso_annonce: '223' },
      { id: 31, numero: '31', nom: 'OPM augcap', has_ost: true, has_avis: true, has_annonce: true, code_iso_avis: '201', code_iso_annonce: '224' },
      { id: 32, numero: '32', nom: 'Programme rachat', has_ost: false, has_avis: true, has_annonce: false, code_iso_avis: '202', code_iso_annonce: null },
      { id: 33, numero: '33', nom: 'Franchissement seuils', has_ost: false, has_avis: false, has_annonce: true, code_iso_avis: null, code_iso_annonce: '225' },
      { id: 34, numero: '34', nom: 'Emprunt oblig ordinaire', has_ost: true, has_avis: true, has_annonce: true, code_iso_avis: '203', code_iso_annonce: '226' },
      { id: 35, numero: '35', nom: 'Emprunt oblig convertible', has_ost: true, has_avis: true, has_annonce: true, code_iso_avis: '204', code_iso_annonce: '227' },
      { id: 36, numero: '36', nom: 'Emprunt oblig remboursable', has_ost: true, has_avis: true, has_annonce: true, code_iso_avis: '205', code_iso_annonce: '228' },
      { id: 37, numero: '37', nom: 'Coupon intérêt', has_ost: true, has_avis: false, has_annonce: false, code_iso_avis: null, code_iso_annonce: null },
      { id: 38, numero: '38', nom: 'Conv obligations→actions', has_ost: true, has_avis: true, has_annonce: false, code_iso_avis: '206', code_iso_annonce: null },
      { id: 39, numero: '39', nom: 'Rembours obligations→actions', has_ost: true, has_avis: true, has_annonce: false, code_iso_avis: '207', code_iso_annonce: null },
      { id: 40, numero: '40', nom: 'Modif parité conversion', has_ost: false, has_avis: true, has_annonce: false, code_iso_avis: '208', code_iso_annonce: null },
      { id: 41, numero: '41', nom: 'Modif parité remboursement', has_ost: false, has_avis: true, has_annonce: false, code_iso_avis: '209', code_iso_annonce: null },
      { id: 42, numero: '42', nom: 'Révision taux facial', has_ost: true, has_avis: false, has_annonce: true, code_iso_avis: null, code_iso_annonce: '228' },
      { id: 43, numero: '43', nom: 'Adhésion sté bourse', has_ost: false, has_avis: false, has_annonce: true, code_iso_avis: null, code_iso_annonce: '228' },
      { id: 44, numero: '44', nom: 'Avis réglementaire', has_ost: false, has_avis: true, has_annonce: false, code_iso_avis: '210', code_iso_annonce: null },
      { id: 45, numero: '45', nom: 'Jours fériés', has_ost: false, has_avis: true, has_annonce: false, code_iso_avis: '211', code_iso_annonce: null },
      { id: 46, numero: '46', nom: 'Convocation assemblée', has_ost: false, has_avis: false, has_annonce: true, code_iso_avis: null, code_iso_annonce: '228' }
    ].map(e => ({ 
      id: e.id,
      code: e.numero,
      nom: e.nom,
      flags: JSON.stringify({
        has_ost: e.has_ost,
        has_avis: e.has_avis,
        has_annonce: e.has_annonce,
        code_iso_avis: e.code_iso_avis,
        code_iso_annonce: e.code_iso_annonce
      }),
      createdAt: new Date(), 
      updatedAt: new Date() 
    }));
    
    await queryInterface.bulkInsert('EvenementCorporates', evenements, {});
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('EvenementCorporates', null, {});
  }
};
