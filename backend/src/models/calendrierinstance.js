module.exports = (sequelize, DataTypes) => {
  const CalendrierInstance = sequelize.define('CalendrierInstance', {
    avis_id: { type: DataTypes.INTEGER },
    annonce_id: { type: DataTypes.INTEGER },
    steps_data: { type: DataTypes.JSON }, // [{ label: string, targetDate: date, completed: bool, rappell: bool }]
    date_cloture: { type: DataTypes.DATEONLY }
  });

  CalendrierInstance.associate = (models) => {
    CalendrierInstance.belongsTo(models.Avis, { foreignKey: 'avis_id', as: 'avis' });
    CalendrierInstance.belongsTo(models.Annonce, { foreignKey: 'annonce_id', as: 'annonce' });
  };

  return CalendrierInstance;
};
