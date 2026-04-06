module.exports = (sequelize, DataTypes) => {
  const JourFerie = sequelize.define('JourFerie', {
    nom: { type: DataTypes.STRING, allowNull: false },
    date: { type: DataTypes.DATEONLY, allowNull: false },
    is_doute: { type: DataTypes.BOOLEAN, defaultValue: false }
  });

  return JourFerie;
};
