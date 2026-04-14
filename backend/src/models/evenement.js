module.exports = (sequelize, DataTypes) => {
  const EvenementCorporate = sequelize.define('EvenementCorporate', {
    nom: { type: DataTypes.STRING, allowNull: false },
    numero: { type: DataTypes.STRING, allowNull: false, unique: true },
    description: { type: DataTypes.TEXT },
    has_ost: { type: DataTypes.BOOLEAN },
    has_avis: { type: DataTypes.BOOLEAN },
    has_annonce: { type: DataTypes.BOOLEAN },
    code_iso_avis: { type: DataTypes.STRING },
    code_iso_annonce: { type: DataTypes.STRING }
  });

  EvenementCorporate.associate = (models) => {
    EvenementCorporate.hasMany(models.Avis, { foreignKey: 'evenement_id', as: 'avis' });
    EvenementCorporate.hasMany(models.Annonce, { foreignKey: 'evenement_id', as: 'annonces' });
    EvenementCorporate.hasMany(models.DestinataireAlerte, { foreignKey: 'evenement_id', as: 'alertes_config' });
    EvenementCorporate.hasOne(models.EventCorporateConfig, { foreignKey: 'evenement_id', as: 'config' });
  };

  return EvenementCorporate;
};
