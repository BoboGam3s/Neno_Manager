module.exports = (sequelize, DataTypes) => {
  const DestinataireAlerte = sequelize.define('DestinataireAlerte', {
    destinataire_id: { type: DataTypes.INTEGER, allowNull: false, primaryKey: true },
    evenement_id: { type: DataTypes.INTEGER, allowNull: false, primaryKey: true },
    alert_avis: { type: DataTypes.BOOLEAN, defaultValue: false },
    alert_ost: { type: DataTypes.BOOLEAN, defaultValue: false },
    alert_calendrier: { type: DataTypes.BOOLEAN, defaultValue: false }
  });

  DestinataireAlerte.associate = (models) => {
    DestinataireAlerte.belongsTo(models.Destinataire, { foreignKey: 'destinataire_id', as: 'destinataire' });
    DestinataireAlerte.belongsTo(models.EvenementCorporate, { foreignKey: 'evenement_id', as: 'evenement' });
  };

  return DestinataireAlerte;
};
