module.exports = (sequelize, DataTypes) => {
  const AvisVersion = sequelize.define('AvisVersion', {
    avis_id: { type: DataTypes.INTEGER, allowNull: false },
    version_number: { type: DataTypes.INTEGER, allowNull: false },
    content_data: { type: DataTypes.JSON },
    modified_by: { type: DataTypes.INTEGER },
    modified_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
  });

  AvisVersion.associate = (models) => {
    AvisVersion.belongsTo(models.Avis, { foreignKey: 'avis_id', as: 'avis' });
  };

  return AvisVersion;
};
