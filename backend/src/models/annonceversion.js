module.exports = (sequelize, DataTypes) => {
  const AnnonceVersion = sequelize.define('AnnonceVersion', {
    annonce_id: { type: DataTypes.INTEGER, allowNull: false },
    version: { type: DataTypes.INTEGER, allowNull: false },
    contenu_json: { type: DataTypes.JSON },
    created_by: { type: DataTypes.INTEGER },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
  });

  AnnonceVersion.associate = (models) => {
    AnnonceVersion.belongsTo(models.Annonce, { foreignKey: 'annonce_id', as: 'annonce' });
  };

  return AnnonceVersion;
};
