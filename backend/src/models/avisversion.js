module.exports = (sequelize, DataTypes) => {
  const AvisVersion = sequelize.define('AvisVersion', {
    avis_id: { type: DataTypes.INTEGER, allowNull: false },
    version: { type: DataTypes.INTEGER, allowNull: false },
    contenu_json: { type: DataTypes.JSON },
    created_by: { type: DataTypes.INTEGER },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
  });

  AvisVersion.associate = (models) => {
    AvisVersion.belongsTo(models.Avis, { foreignKey: 'avis_id', as: 'avis' });
  };

  return AvisVersion;
};
