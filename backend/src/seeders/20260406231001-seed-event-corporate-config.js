'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // In a real scenario we'd do a lookup for EvenementCorporate code or ID
    // Let's assume IDs 1-4 correspond to these events or we match them by code.
    // For this seeder, we map to existing codes from 20260316094204-create-evenement-corporate.js if any,
    // or insert them assuming sequential IDs.
    
    // Helper to generate the schema objects
    const introActionsSchema = [
      { key: 'emetteur', type: 'text', required: true, label_fr: 'Emetteur', label_en: 'Issuer', label_ar: 'المصدر' },
      { key: 'procedure_cotation', type: 'select', required: true, label_fr: 'Procédure de 1ère cotation', label_en: 'First Listing Procedure', label_ar: 'إجراء الإدراج الأول' },
      { key: 'type_introduction', type: 'select', required: true, label_fr: 'Type d\'introduction', label_en: 'Introduction Type', label_ar: 'نوع الإدراج' },
      { key: 'valeur_nominale', type: 'number', required: true, label_fr: 'Valeur nominale', label_en: 'Nominal Value', label_ar: 'القيمة الاسمية' },
      { key: 'prix_introduction', type: 'number', required: true, label_fr: 'Prix d\'introduction', label_en: 'Introduction Price', label_ar: 'سعر الإدراج' },
      { key: 'nombre_titres', type: 'number', required: true, label_fr: 'Nombre de titres', label_en: 'Number of Shares', label_ar: 'عدد الأسهم' },
      { key: 'date_jouissance', type: 'date', required: true, label_fr: 'Date de jouissance', label_en: 'Dividend Date', label_ar: 'تاريخ الانتفاع' },
      { key: 'date_debut_souscription', type: 'date', required: true, label_fr: 'Date début souscription', label_en: 'Subscription Start Date', label_ar: 'تاريخ بدء الاكتتاب' },
      { key: 'date_fin_souscription', type: 'date', required: true, label_fr: 'Date fin souscription', label_en: 'Subscription End Date', label_ar: 'تاريخ انتهاء الاكتتاب' },
      { key: 'conseiller_financier', type: 'text', required: true, label_fr: 'Conseiller Financier', label_en: 'Financial Advisor', label_ar: 'المستشار المالي' },
      { key: 'syndicat_placement', type: 'text', required: true, label_fr: 'Syndicat de placement', label_en: 'Placement Syndicate', label_ar: 'نقابة التوظيف' }
    ];

    const modificationFormeSchema = [
      { key: 'instance', type: 'text', required: true, label_fr: 'Instance', label_en: 'Instance', label_ar: 'الهيئة' },
      { key: 'nouvelle_forme_1', type: 'text', required: false, label_fr: 'Nouvelle forme (1ère ligne)', label_en: 'New form (1st line)', label_ar: 'الشكل الجديد (السطر الأول)' },
      { key: 'nouvelle_forme_2', type: 'text', required: false, label_fr: 'Nouvelle forme (2ème ligne)', label_en: 'New form (2nd line)', label_ar: 'الشكل الجديد (السطر الثاني)' },
      { key: 'nouveau_code_isin_1', type: 'text', required: false, label_fr: 'Nouveau code ISIN (ligne 1)', label_en: 'New ISIN code (line 1)', label_ar: 'رمز ISIN الجديد (السطر الأول)' },
      { key: 'nouveau_code_isin_2', type: 'text', required: false, label_fr: 'Nouveau code ISIN (ligne 2)', label_en: 'New ISIN code (line 2)', label_ar: 'رمز ISIN الجديد (السطر الثاني)' }
    ];

    const franchissementSeuilsSchema = [
      { key: 'declarant', type: 'text', required: true, label_fr: 'Déclarant', label_en: 'Declarant', label_ar: 'المصرح' },
      { key: 'valeur', type: 'select', required: true, label_fr: 'Valeur', label_en: 'Security', label_ar: 'القيمة' },
      { key: 'nature', type: 'text', required: true, label_fr: 'Nature', label_en: 'Nature', label_ar: 'الطبيعة' },
      { key: 'marche', type: 'text', required: true, label_fr: 'Marché', label_en: 'Market', label_ar: 'السوق' },
      { key: 'quantite_vendue', type: 'number', required: true, label_fr: 'Quantité vendue', label_en: 'Quantity Sold', label_ar: 'الكمية المباعة' },
      { key: 'prix_unitaire', type: 'number', required: true, label_fr: 'Prix unitaire', label_en: 'Unit Price', label_ar: 'سعر الوحدة' },
      { key: 'contrepartie', type: 'text', required: true, label_fr: 'Contrepartie', label_en: 'Counterparty', label_ar: 'الطرف المقابل' },
      { key: 'seuil_franchi', type: 'text', required: true, label_fr: 'Seuil franchi (capital/DV)', label_en: 'Threshold Crossed', label_ar: 'الحد المتجاوز' },
      { key: 'date_franchissement', type: 'date', required: true, label_fr: 'Date de franchissement', label_en: 'Crossing Date', label_ar: 'تاريخ التجاوز' },
      { key: 'part_detenue', type: 'text', required: true, label_fr: 'Part détenue après franchissement', label_en: 'Stake Held After', label_ar: 'الحصة المحتفظ بها' },
      { key: 'intention', type: 'textarea', required: false, label_fr: 'Intention du déclarant', label_en: 'Declarant\'s Intention', label_ar: 'نية المصرح' }
    ];

    const revisionTauxFacialSchema = [
      { key: 'societe', type: 'text', required: true, label_fr: 'Société', label_en: 'Company', label_ar: 'الشركة' },
      { key: 'tranche', type: 'text', required: true, label_fr: 'Tranche', label_en: 'Tranche', label_ar: 'الشريحة' },
      { key: 'date_effet', type: 'date', required: true, label_fr: 'Date d\'effet', label_en: 'Effective Date', label_ar: 'تاريخ السريان' },
      { key: 'nouveau_taux', type: 'number', required: true, label_fr: 'Nouveau taux', label_en: 'New Rate', label_ar: 'المعدل الجديد' }
    ];

    await queryInterface.bulkInsert('EventCorporateConfigs', [
      {
        evenement_id: 1, // Assume 1 is 'Introduction d'actions en bourse'
        article_loi: 'Loi 1-2-3',
        article_reglement_general: 'Art 1.1.18',
        circulaire_cdvm: 'Circulaire CDVM 2026',
        instance: 'Directoire',
        avis_approbation: true,
        note_information: true,
        code_iso_avis: 'ENR.GOFIM.171.1',
        code_iso_annonce: 'ENR.GOFIM.212.1',
        calendrier_type: true,
        lien_note_information: true,
        activation_commentaires: true,
        can_generate_avis: true,
        can_generate_annonce: true,
        form_schema: JSON.stringify(introActionsSchema),
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        evenement_id: 2, // Modification de la forme de titre de capital
        article_loi: 'Loi X',
        article_reglement_general: 'Art 1.2.11',
        circulaire_cdvm: '',
        instance: 'AGM',
        avis_approbation: false,
        note_information: false,
        code_iso_avis: 'ENR.GOFIM.172.1',
        code_iso_annonce: 'ENR.GOFIM.213.1',
        calendrier_type: false,
        lien_note_information: false,
        activation_commentaires: false,
        can_generate_avis: true,
        can_generate_annonce: true,
        form_schema: JSON.stringify(modificationFormeSchema),
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        evenement_id: 3, // Franchissement de seuils
        article_loi: '',
        article_reglement_general: '',
        circulaire_cdvm: '',
        instance: '',
        avis_approbation: false,
        note_information: false,
        code_iso_avis: '',
        code_iso_annonce: 'ENR.GOFIM.300.1',
        calendrier_type: false,
        lien_note_information: false,
        activation_commentaires: false,
        can_generate_avis: false, // Annonce ONLY
        can_generate_annonce: true,
        form_schema: JSON.stringify(franchissementSeuilsSchema),
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        evenement_id: 4, // Révision du taux facial
        article_loi: '',
        article_reglement_general: '',
        circulaire_cdvm: '',
        instance: '',
        avis_approbation: false,
        note_information: false,
        code_iso_avis: '',
        code_iso_annonce: 'ENR.GOFIM.400.1',
        calendrier_type: false,
        lien_note_information: false,
        activation_commentaires: false,
        can_generate_avis: false, // Annonce ONLY
        can_generate_annonce: true,
        form_schema: JSON.stringify(revisionTauxFacialSchema),
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ], {});
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('EventCorporateConfigs', null, {});
  }
};
