'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('EtapeCalendrierInstances', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      calendrier_instance_id: {
        type: Sequelize.INTEGER
      },
      etape_type_id: {
        type: Sequelize.INTEGER
      },
      date_calculee: {
        type: Sequelize.DATEONLY
      },
      date_forcee: {
        type: Sequelize.DATEONLY
      },
      is_locked: {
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
    await queryInterface.dropTable('EtapeCalendrierInstances');
  }
};