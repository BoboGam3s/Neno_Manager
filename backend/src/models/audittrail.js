module.exports = (sequelize, DataTypes) => {
  const AuditTrail = sequelize.define('AuditTrail', {
    user_id: { type: DataTypes.INTEGER },
    action: { type: DataTypes.STRING, allowNull: false },
    entity_type: { type: DataTypes.STRING, allowNull: false },
    entity_id: { type: DataTypes.INTEGER },
    details_json: { type: DataTypes.JSON }
  });

  AuditTrail.associate = (models) => {
    AuditTrail.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
  };

  return AuditTrail;
};
