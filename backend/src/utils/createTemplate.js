const PizZip = require('pizzip');
const fs = require('fs');
const path = require('path');

/**
 * Creates a very basic Word document (.docx) with docxtemplater tags for testing.
 */
function createBasicTemplate() {
  const zip = new PizZip();
  
  // 1. [Content_Types].xml
  zip.file('[Content_Types].xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`);

  // 2. _rels/.rels
  zip.file('_rels/.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`);

  // 3. word/document.xml
  const docXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <w:p><w:r><w:t>AVIS N°: {numero}</w:t></w:r></w:p>
    <w:p><w:r><w:t>Casablanca, le {date_generation}</w:t></w:r></w:p>
    <w:p></w:p>
    <w:p><w:r><w:t>OBJET: {evenement_nom}</w:t></w:r></w:p>
    <w:p></w:p>
    <w:p><w:r><w:t>VALEURS CONCERNEES:</w:t></w:r></w:p>
    {#valeurs}
    <w:p><w:r><w:t>- {libelle} ({ticker})</w:t></w:r></w:p>
    {/valeurs}
    <w:p></w:p>
    <w:p><w:r><w:t>REFERENCES REGLEMENTAIRES:</w:t></w:r></w:p>
    {#references}
    <w:p><w:r><w:t>- {type}: {contenu}</w:t></w:r></w:p>
    {/references}
    <w:p></w:p>
    <w:p><w:r><w:t>CALENDRIER DES OPERATIONS:</w:t></w:r></w:p>
    {#calendrier}
    <w:p><w:r><w:t>{libelle}: {date}</w:t></w:r></w:p>
    {/calendrier}
    <w:p></w:p>
    <w:p><w:r><w:t>Le présent avis annule et remplace...</w:t></w:r></w:p>
  </w:body>
</w:document>`;
  zip.file('word/document.xml', docXml);

  const buffer = zip.generate({ type: 'nodebuffer' });
  const outPath = path.resolve(__dirname, '../../templates/avis_template_fr.docx');
  fs.writeFileSync(outPath, buffer);
  console.log(`Avis template created at ${outPath}`);
}

function createAnnonceTemplate() {
  const zip = new PizZip();
  zip.file('[Content_Types].xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`);
  zip.file('_rels/.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`);

  const docXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <w:p><w:r><w:t>ANNONCE N°: {numero}</w:t></w:r></w:p>
    <w:p><w:r><w:t>Casablanca, le {date_generation}</w:t></w:r></w:p>
    <w:p></w:p>
    <w:p><w:r><w:t>OBJET: {evenement_nom}</w:t></w:r></w:p>
    <w:p></w:p>
    <w:p><w:r><w:t>CONCERNE:</w:t></w:r></w:p>
    {#valeurs}
    <w:p><w:r><w:t>- {libelle} ({ticker})</w:t></w:r></w:p>
    {/valeurs}
    <w:p></w:p>
    <w:p><w:r><w:t>TEXTE DE L'ANNONCE:</w:t></w:r></w:p>
    {#articles}
    <w:p><w:r><w:t>{contenu_fr}</w:t></w:r></w:p>
    {/articles}
    <w:p></w:p>
    <w:p><w:r><w:t>Signature,</w:t></w:r></w:p>
  </w:body>
</w:document>`;
  zip.file('word/document.xml', docXml);

  const buffer = zip.generate({ type: 'nodebuffer' });
  const outPath = path.resolve(__dirname, '../../templates/annonce_template_fr.docx');
  fs.writeFileSync(outPath, buffer);
  console.log(`Annonce template created at ${outPath}`);
}

createBasicTemplate();
createAnnonceTemplate();
