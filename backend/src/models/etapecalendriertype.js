module.exports = (sequelize, DataTypes) => {
  const EtapeCalendrierType = sequelize.define('EtapeCalendrierType', {
    calendrier_type_id: { type: DataTypes.INTEGER, allowNull: false },
    label: { type: DataTypes.STRING, allowNull: false },
    offset: { type: DataTypes.INTEGER, defaultValue: 0 },
    offsetType: { type: DataTypes.STRING, defaultValue: 'business' }, // 'business' or 'calendar'
    rappel: { type: DataTypes.BOOLEAN, defaultValue: false },
    ordre: { type: DataTypes.INTEGER, defaultValue: 0 }
  });

  EtapeCalendrierType.associate = (models) => {
    EtapeCalendrierType.belongsTo(models.CalendriersType, { foreignKey: 'calendrier_type_id', as: 'calendrierType' });
  };

  return EtapeCalendrierType;
};
