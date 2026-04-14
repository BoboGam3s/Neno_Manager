module.exports = (sequelize, DataTypes) => {
  const Annonce = sequelize.define('Annonce', {
    numero: { type: DataTypes.STRING, allowNull: false, unique: true },
    evenement_id: { type: DataTypes.INTEGER, allowNull: false },
    valeur_id: { type: DataTypes.INTEGER },
    date_generation: { type: DataTypes.DATEONLY, allowNull: false },
    statut: { type: DataTypes.ENUM('brouillon', 'valide', 'diffuse'), defaultValue: 'brouillon' },
    version: { type: DataTypes.INTEGER, defaultValue: 1 },
    contenu_json: { type: DataTypes.JSON },
    path_fr: { type: DataTypes.STRING },
    path_ar: { type: DataTypes.STRING },
    path_en: { type: DataTypes.STRING }
  });

  Annonce.associate = (models) => {
    Annonce.belongsTo(models.EvenementCorporate, { foreignKey: 'evenement_id', as: 'evenement' });
    Annonce.belongsTo(models.Valeur, { foreignKey: 'valeur_id', as: 'valeur' });
    Annonce.hasMany(models.ResultatOperation, { foreignKey: 'annonce_id', as: 'resultats' });
  };

  return Annonce;
};
