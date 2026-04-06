'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('EvenementCorporates', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      numero: {
        type: Sequelize.STRING
      },
      nom: {
        type: Sequelize.STRING
      },
      has_ost: {
        type: Sequelize.BOOLEAN
      },
      has_avis: {
        type: Sequelize.BOOLEAN
      },
      has_annonce: {
        type: Sequelize.BOOLEAN
      },
      code_iso_avis: {
        type: Sequelize.STRING
      },
      code_iso_annonce: {
        type: Sequelize.STRING
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('EvenementCorporates');
  }
};