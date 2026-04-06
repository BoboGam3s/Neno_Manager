module.exports = (sequelize, DataTypes) => {
  const Alerte = sequelize.define('Alerte', {
    type: { type: DataTypes.STRING, allowNull: false }, // 'Email', 'Dashboard'
    message: { type: DataTypes.TEXT, allowNull: false },
    is_read: { type: DataTypes.BOOLEAN, defaultValue: false },
    user_id: { type: DataTypes.INTEGER }
  });

  Alerte.associate = (models) => {
    Alerte.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
  };

  return Alerte;
};
