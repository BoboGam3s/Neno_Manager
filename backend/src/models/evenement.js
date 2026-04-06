module.exports = (sequelize, DataTypes) => {
  const EvenementCorporate = sequelize.define('EvenementCorporate', {
    nom: { type: DataTypes.STRING, allowNull: false },
    code: { type: DataTypes.STRING, allowNull: false, unique: true },
    description: { type: DataTypes.TEXT },
    flags: { type: DataTypes.JSON }
  });

  EvenementCorporate.associate = (models) => {
    EvenementCorporate.hasMany(models.Avis, { foreignKey: 'evenement_id', as: 'avis' });
    EvenementCorporate.hasMany(models.Annonce, { foreignKey: 'evenement_id', as: 'annonces' });
    EvenementCorporate.hasMany(models.DestinataireAlerte, { foreignKey: 'evenement_id', as: 'alertes_config' });
  };

  return EvenementCorporate;
};
