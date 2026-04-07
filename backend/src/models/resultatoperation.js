module.exports = (sequelize, DataTypes) => {
  const ResultatOperation = sequelize.define('ResultatOperation', {
    annonce_id: { type: DataTypes.INTEGER, allowNull: false },
    categorie: { type: DataTypes.STRING },
    titres_irreductible: { type: DataTypes.INTEGER },
    titres_reductible: { type: DataTypes.INTEGER },
    titres_souscrits: { type: DataTypes.INTEGER },
    part_pourcent: { type: DataTypes.FLOAT }
  });

  ResultatOperation.associate = (models) => {
    ResultatOperation.belongsTo(models.Annonce, { foreignKey: 'annonce_id', as: 'annonce' });
  };

  return ResultatOperation;
};
