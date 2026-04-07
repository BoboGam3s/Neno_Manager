module.exports = (sequelize, DataTypes) => {
  const EventCorporateConfig = sequelize.define('EventCorporateConfig', {
    evenement_id: { type: DataTypes.INTEGER, allowNull: false, unique: true },
    article_loi: { type: DataTypes.STRING },
    article_reglement_general: { type: DataTypes.STRING },
    circulaire_cdvm: { type: DataTypes.STRING },
    instance: { type: DataTypes.STRING },
    avis_approbation: { type: DataTypes.BOOLEAN, defaultValue: false },
    note_information: { type: DataTypes.BOOLEAN, defaultValue: false },
    code_iso_avis: { type: DataTypes.STRING },
    code_iso_annonce: { type: DataTypes.STRING },
    calendrier_type: { type: DataTypes.BOOLEAN, defaultValue: false },
    lien_note_information: { type: DataTypes.BOOLEAN, defaultValue: false },
    activation_commentaires: { type: DataTypes.BOOLEAN, defaultValue: false },
    can_generate_avis: { type: DataTypes.BOOLEAN, defaultValue: true },
    can_generate_annonce: { type: DataTypes.BOOLEAN, defaultValue: true },
    form_schema: { type: DataTypes.JSON }
  });

  EventCorporateConfig.associate = (models) => {
    EventCorporateConfig.belongsTo(models.EvenementCorporate, { foreignKey: 'evenement_id', as: 'evenement' });
  };

  return EventCorporateConfig;
};
