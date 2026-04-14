const db = require('./src/models');
const bcrypt = require('bcryptjs');

async function resetAndSeed() {
  try {
    console.log('🔄 Synchronisation de la base de données (force: true)...');
    await db.sequelize.sync({ force: true });
    
    console.log('✅ Base de données recréée. Ajout des données de test...');

    // 1. Utilisateur Admin
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash('admin123', salt);
    await db.User.create({ 
      name: 'Administrateur', 
      email: 'admin@nanomanager.com', 
      password_hash: hash, 
      role: 'admin' 
    });

    // 2. Valeurs cotées (Real-world examples)
    const val1 = await db.Valeur.create({ 
      nom: 'Maroc Telecom', 
      ticker: 'IAM', 
      isin: 'MA000001', 
      type_valeur: 'Action'
    });
    const val2 = await db.Valeur.create({ 
      nom: 'Attijariwafa Bank', 
      ticker: 'ATW', 
      isin: 'MA000002', 
      type_valeur: 'Action'
    });

    // 3. Événements Corporates
    const ev1 = await db.EvenementCorporate.create({ 
      numero: 'EV001', 
      nom: 'Paiement de Dividendes Oridnaires', 
      description: 'Distribution annuelle de dividendes au titre de l\'exercice 2025',
      has_ost: true,
      has_avis: true,
      has_annonce: true,
      code_iso_avis: 'ISO-DIV-1',
      code_iso_annonce: 'ISO-DIV-2'
    });

    const ev2 = await db.EvenementCorporate.create({ 
      numero: 'EV002', 
      nom: 'Augmentation de Capital', 
      description: 'Opération d\'augmentation de capital par apport en numéraire',
      has_ost: true,
      has_avis: true,
      has_annonce: true,
      code_iso_avis: 'ISO-CAP-1',
      code_iso_annonce: 'ISO-CAP-2'
    });

    // 4. Configuration par défaut pour les événements (New field added to controller)
    await db.EventCorporateConfig.create({
      evenement_id: ev1.id,
      article_loi: 'Loi n° 17-95 relative aux sociétés anonymes',
      article_reglement_general: 'Article 3.2.1 du Règlement Général de la Bourse',
      circulaire_cdvm: 'Circulaire n° 01/2012',
      instance: 'Directoire',
      can_generate_avis: true,
      can_generate_annonce: true
    });

    // 5. Avis (Exemples synchronisés avec le nouveau modèle)
    const avis1 = await db.Avis.create({
      numero: 'AV-2026-001',
      evenement_id: ev1.id,
      valeur_id: val1.id,
      date_generation: '2026-04-01',
      statut: 'valide',
      contenu_json: { values: { montant_brut: 5.5, date_detachement: '2026-05-15' } }
    });

    const avis2 = await db.Avis.create({
      numero: 'AV-2026-002',
      evenement_id: ev2.id,
      valeur_id: val2.id,
      date_generation: '2026-04-05',
      statut: 'brouillon',
      contenu_json: { values: { ratio: '1 pour 10', prix_souscription: 150 } }
    });

    // 6. Annonces
    await db.Annonce.create({
      numero: 'AN-2026-001',
      evenement_id: ev1.id,
      valeur_id: val1.id,
      date_generation: '2026-04-02',
      statut: 'valide',
      contenu_json: { data: 'Données détaillées de l\'annonce dividendes' }
    });

    console.log('🎉 Base de données réinitialisée et peuplée avec succès !');
    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur lors du reset/seed:', error);
    process.exit(1);
  }
}

resetAndSeed();
