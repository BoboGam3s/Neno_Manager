'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // 1. Create EventCorporateConfigs table
    await queryInterface.createTable('EventCorporateConfigs', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      evenement_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        unique: true
      },
      article_loi: { type: Sequelize.STRING },
      article_reglement_general: { type: Sequelize.STRING },
      circulaire_cdvm: { type: Sequelize.STRING },
      instance: { type: Sequelize.STRING },
      avis_approbation: { type: Sequelize.BOOLEAN, defaultValue: false },
      note_information: { type: Sequelize.BOOLEAN, defaultValue: false },
      code_iso_avis: { type: Sequelize.STRING },
      code_iso_annonce: { type: Sequelize.STRING },
      calendrier_type: { type: Sequelize.BOOLEAN, defaultValue: false },
      lien_note_information: { type: Sequelize.BOOLEAN, defaultValue: false },
      activation_commentaires: { type: Sequelize.BOOLEAN, defaultValue: false },
      can_generate_avis: { type: Sequelize.BOOLEAN, defaultValue: true },
      can_generate_annonce: { type: Sequelize.BOOLEAN, defaultValue: true },
      form_schema: { type: Sequelize.JSON },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });

    // 2. Create ResultatOperations table
    await queryInterface.createTable('ResultatOperations', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      annonce_id: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      categorie: { type: Sequelize.STRING },
      titres_irreductible: { type: Sequelize.INTEGER },
      titres_reductible: { type: Sequelize.INTEGER },
      titres_souscrits: { type: Sequelize.INTEGER },
      part_pourcent: { type: Sequelize.FLOAT },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });

    // 3. Add columns to Avis
    await queryInterface.addColumn('Avis', 'abroge_avis_id', { type: Sequelize.INTEGER });
    await queryInterface.addColumn('Avis', 'note_information_ref', { type: Sequelize.STRING });
    await queryInterface.addColumn('Avis', 'note_information_url', { type: Sequelize.STRING });
    await queryInterface.addColumn('Avis', 'path_fr', { type: Sequelize.STRING });
    await queryInterface.addColumn('Avis', 'path_ar', { type: Sequelize.STRING });
    await queryInterface.addColumn('Avis', 'path_en', { type: Sequelize.STRING });

    // 4. Add columns to Annonces
    await queryInterface.addColumn('Annonces', 'path_fr', { type: Sequelize.STRING });
    await queryInterface.addColumn('Annonces', 'path_ar', { type: Sequelize.STRING });
    await queryInterface.addColumn('Annonces', 'path_en', { type: Sequelize.STRING });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('Annonces', 'path_en');
    await queryInterface.removeColumn('Annonces', 'path_ar');
    await queryInterface.removeColumn('Annonces', 'path_fr');

    await queryInterface.removeColumn('Avis', 'path_en');
    await queryInterface.removeColumn('Avis', 'path_ar');
    await queryInterface.removeColumn('Avis', 'path_fr');
    await queryInterface.removeColumn('Avis', 'note_information_url');
    await queryInterface.removeColumn('Avis', 'note_information_ref');
    await queryInterface.removeColumn('Avis', 'abroge_avis_id');

    await queryInterface.dropTable('ResultatOperations');
    await queryInterface.dropTable('EventCorporateConfigs');
  }
};
