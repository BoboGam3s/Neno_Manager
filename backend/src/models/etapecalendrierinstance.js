module.exports = (sequelize, DataTypes) => {
  const EtapeCalendrierInstance = sequelize.define('EtapeCalendrierInstance', {
    calendrier_instance_id: { type: DataTypes.INTEGER, allowNull: false },
    label: { type: DataTypes.STRING, allowNull: false },
    target_date: { type: DataTypes.DATEONLY },
    completed: { type: DataTypes.BOOLEAN, defaultValue: false },
    rappel: { type: DataTypes.BOOLEAN, defaultValue: false },
    ordre: { type: DataTypes.INTEGER, defaultValue: 0 }
  });

  EtapeCalendrierInstance.associate = (models) => {
    EtapeCalendrierInstance.belongsTo(models.CalendrierInstance, { foreignKey: 'calendrier_instance_id', as: 'calendrierInstance' });
  };

  return EtapeCalendrierInstance;
};
