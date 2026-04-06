module.exports = (sequelize, DataTypes) => {
  const ListeDiffusionDestinataire = sequelize.define('ListeDiffusionDestinataire', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    liste_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    destinataire_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    }
  }, {
    tableName: 'ListeDiffusionDestinataires'
  });

  return ListeDiffusionDestinataire;
};
