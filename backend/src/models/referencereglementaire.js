module.exports = (sequelize, DataTypes) => {
  const ReferenceReglementaire = sequelize.define('ReferenceReglementaire', {
    titre: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT },
    date_publication: { type: DataTypes.DATEONLY },
    evenement_id: { type: DataTypes.INTEGER }
  });

  return ReferenceReglementaire;
};
