'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Valeurs', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      libelle: {
        type: Sequelize.STRING
      },
      ticker: {
        type: Sequelize.STRING
      },
      code: {
        type: Sequelize.STRING
      },
      compartiment: {
        type: Sequelize.STRING
      },
      mode_cotation: {
        type: Sequelize.STRING
      },
      secteur: {
        type: Sequelize.STRING
      },
      date_cotation: {
        type: Sequelize.DATE
      },
      ligne_cotation: {
        type: Sequelize.INTEGER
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
    await queryInterface.dropTable('Valeurs');
  }
};