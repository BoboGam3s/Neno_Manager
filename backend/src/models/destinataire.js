module.exports = (sequelize, DataTypes) => {
  const Destinataire = sequelize.define('Destinataire', {
    nom: { type: DataTypes.STRING, allowNull: false },
    organisation: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false, validate: { isEmail: true } },
    role: { type: DataTypes.STRING },
    categorie: { type: DataTypes.STRING, allowNull: false }
  });

  Destinataire.associate = (models) => {
    Destinataire.belongsToMany(models.ListeDiffusion, {
      through: 'ListeDiffusionDestinataire',
      as: 'listes',
      foreignKey: 'destinataire_id',
      otherKey: 'liste_id'
    });
    Destinataire.hasMany(models.DestinataireAlerte, { foreignKey: 'destinataire_id', as: 'alertes_config' });
  };

  return Destinataire;
};
