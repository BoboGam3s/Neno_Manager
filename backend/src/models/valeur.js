module.exports = (sequelize, DataTypes) => {
  const Valeur = sequelize.define('Valeur', {
    nom: { type: DataTypes.STRING, allowNull: false },
    ticker: { type: DataTypes.STRING, allowNull: false, unique: true },
    isin: { type: DataTypes.STRING, allowNull: false, unique: true },
    type_valeur: { type: DataTypes.STRING } // Action, Obligation, etc.
  });

  return Valeur;
};
