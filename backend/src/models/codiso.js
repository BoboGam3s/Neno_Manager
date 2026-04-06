module.exports = (sequelize, DataTypes) => {
  const CodeIso = sequelize.define('CodeIso', {
    code: { type: DataTypes.STRING, allowNull: false },
    prefixe: { type: DataTypes.STRING },
    type: { type: DataTypes.STRING },
    evenement_id: { type: DataTypes.INTEGER }
  });

  return CodeIso;
};
