module.exports = (sequelize, DataTypes) => {
  const CalendriersType = sequelize.define('CalendriersType', {
    nom: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT },
    evenement_id: { type: DataTypes.INTEGER },
    steps: { type: DataTypes.JSON }
  });

  CalendriersType.associate = (models) => {
    if (models.EtapeCalendrierType) {
      CalendriersType.hasMany(models.EtapeCalendrierType, { foreignKey: 'calendrier_type_id', as: 'etapes' });
    }
  };

  return CalendriersType;
};
