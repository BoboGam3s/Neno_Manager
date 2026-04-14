module.exports = (sequelize, DataTypes) => {
  const Avis = sequelize.define('Avis', {
    numero: { type: DataTypes.STRING, allowNull: false, unique: true },
    evenement_id: { type: DataTypes.INTEGER, allowNull: false },
    valeur_id: { type: DataTypes.INTEGER },
    date_generation: { type: DataTypes.DATEONLY, allowNull: false },
    statut: { type: DataTypes.ENUM('brouillon', 'valide', 'diffuse'), defaultValue: 'brouillon' },
    version: { type: DataTypes.INTEGER, defaultValue: 1 },
    contenu_json: { type: DataTypes.JSON },
    abroge_avis_id: { type: DataTypes.INTEGER },
    note_information_ref: { type: DataTypes.STRING },
    note_information_url: { type: DataTypes.STRING },
    path_fr: { type: DataTypes.STRING },
    path_ar: { type: DataTypes.STRING },
    path_en: { type: DataTypes.STRING }
  });

  Avis.associate = (models) => {
    Avis.belongsTo(models.EvenementCorporate, { foreignKey: 'evenement_id', as: 'evenement' });
    Avis.belongsTo(models.Valeur, { foreignKey: 'valeur_id', as: 'valeur' });
    Avis.belongsTo(models.Avis, { foreignKey: 'abroge_avis_id', as: 'avis_abroge' });
  };

  return Avis;
};
