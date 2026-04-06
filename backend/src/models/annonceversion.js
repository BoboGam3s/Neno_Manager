module.exports = (sequelize, DataTypes) => {
  const AnnonceVersion = sequelize.define('AnnonceVersion', {
    annonce_id: { type: DataTypes.INTEGER, allowNull: false },
    version_number: { type: DataTypes.INTEGER, allowNull: false },
    content_data: { type: DataTypes.JSON },
    modified_by: { type: DataTypes.INTEGER },
    modified_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
  });

  AnnonceVersion.associate = (models) => {
    AnnonceVersion.belongsTo(models.Annonce, { foreignKey: 'annonce_id', as: 'annonce' });
  };

  return AnnonceVersion;
};
