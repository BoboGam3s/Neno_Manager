const nodemailer = require('nodemailer');
require('dotenv').config();

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.mailtrap.io',
      port: process.env.SMTP_PORT || 2525,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
  }

  /**
   * Sends an email with the generated document as an attachment.
   * @param {Object} options - Email options (to, subject, body, filename, content)
   */
  async sendEmailWithAttachment({ to, subject, body, filename, content }) {
    const mailOptions = {
      from: `"NaNo Manager" <noreply@nanomanager.com>`,
      to,
      subject,
      text: body,
      attachments: [
        {
          filename,
          content
        }
      ]
    };

    return this.transporter.sendMail(mailOptions);
  }

  /**
   * Notify a list of destinataires about a new Avis/Annonce
   */
  async diffuseDocument(destinataires, documentType, numero, buffer) {
    const subject = `[NaNo Manager] Nouveau ${documentType} disponible : ${numero}`;
    const body = `Bonjour,\n\nUn nouveau ${documentType} (${numero}) a été généré et est disponible en pièce jointe.\n\nCordialement,\nL'équipe NaNo Manager`;
    const filename = `${documentType}_${numero}.docx`;

    const emails = destinataires.map(d => d.email).filter(e => e);
    
    if (emails.length === 0) return;

    return this.sendEmailWithAttachment({
      to: emails.join(', '),
      subject,
      body,
      filename,
      content: buffer
    });
  }
}

module.exports = new EmailService();
