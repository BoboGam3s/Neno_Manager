module.exports = (sequelize, DataTypes) => {
  const ListeDiffusion = sequelize.define('ListeDiffusion', {
    type_operation: { type: DataTypes.STRING, allowNull: false },
    evenement_id: { type: DataTypes.INTEGER, allowNull: false }
  });

  ListeDiffusion.associate = (models) => {
    ListeDiffusion.belongsTo(models.EvenementCorporate, { foreignKey: 'evenement_id', as: 'evenement' });
    ListeDiffusion.belongsToMany(models.Destinataire, {
      through: 'ListeDiffusionDestinataire',
      as: 'destinataires',
      foreignKey: 'liste_id',
      otherKey: 'destinataire_id'
    });
  };

  return ListeDiffusion;
};
