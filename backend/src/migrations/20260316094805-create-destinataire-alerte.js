'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('DestinataireAlertes', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      destinataire_id: {
        type: Sequelize.INTEGER
      },
      evenement_id: {
        type: Sequelize.INTEGER
      },
      alert_avis: {
        type: Sequelize.BOOLEAN
      },
      alert_ost: {
        type: Sequelize.BOOLEAN
      },
      alert_calendrier: {
        type: Sequelize.BOOLEAN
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
    await queryInterface.dropTable('DestinataireAlertes');
  }
};