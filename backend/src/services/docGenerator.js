const PizZip = require('pizzip');
const Docxtemplater = require('docxtemplater');
const fs = require('fs');
const path = require('path');

/**
 * Service to generate Word documents using templates.
 */
class DocGenerator {
  /**
   * Generates a Word document buffer from a template and data.
   * @param {string} templateName - Name of the template file (e.g., 'avis_template_fr.docx')
   * @param {Object} data - Data to inject into the template
   * @returns {Buffer} - Generated document buffer
   */
  async generateDocument(templateName, data) {
    const templatePath = path.resolve(__dirname, '../../templates', templateName);
    
    if (!fs.existsSync(templatePath)) {
      throw new Error(`Template not found: ${templatePath}`);
    }

    const content = fs.readFileSync(templatePath, 'binary');
    const zip = new PizZip(content);
    
    const doc = new Docxtemplater(zip, {
      paragraphLoop: true,
      linebreaks: true,
    });

    // Render the document with data
    doc.render(data);

    // Get the output as a buffer
    const buf = doc.getZip().generate({
      type: 'nodebuffer',
      compression: 'DEFLATE',
    });

    return buf;
  }
}

module.exports = new DocGenerator();
