module.exports = (sequelize, DataTypes) => {
  const Article = sequelize.define('Article', {
    code: { type: DataTypes.STRING, allowNull: false, unique: true },
    titre_fr: { type: DataTypes.STRING },
    titre_ar: { type: DataTypes.STRING },
    titre_en: { type: DataTypes.STRING },
    contenu_fr: { type: DataTypes.TEXT },
    contenu_ar: { type: DataTypes.TEXT },
    contenu_en: { type: DataTypes.TEXT },
    evenement_id: { type: DataTypes.INTEGER },
    ordre: { type: DataTypes.INTEGER, defaultValue: 0 }
  });

  return Article;
};
