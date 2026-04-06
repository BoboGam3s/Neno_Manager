const cron = require('node-cron');
const dayjs = require('dayjs');
const { CalendrierInstance, Avis, Annonce, DestinataireAlerte, Destinataire, Alerte } = require('../models');
const emailService = require('./emailService');

class AlertEngine {
  start() {
    // Run every day at 08:00 AM
    cron.schedule('0 8 * * *', async () => {
      console.log('[AlertEngine] Running daily calendar step scan...');
      await this.scanAndSendAlerts();
    });
    console.log('[AlertEngine] Started cron job (runs daily at 08:00)');
  }

  async scanAndSendAlerts() {
    try {
      const instances = await CalendrierInstance.findAll({
        include: [
          { model: Avis, as: 'avis' },
          { model: Annonce, as: 'annonce' }
        ]
      });

      const today = dayjs().startOf('day');
      const tomorrow = dayjs().add(1, 'day').startOf('day');

      for (const instance of instances) {
        if (!instance.steps_data) continue;
        
        let relatedEventId = null;
        let documentRef = '';
        
        if (instance.avis) {
          relatedEventId = instance.avis.evenement_id;
          documentRef = instance.avis.numero;
        } else if (instance.annonce) {
          relatedEventId = instance.annonce.evenement_id;
          documentRef = instance.annonce.numero;
        }

        if (!relatedEventId) continue;

        const steps = typeof instance.steps_data === 'string' ? JSON.parse(instance.steps_data) : instance.steps_data;
        
        for (const step of steps) {
          // Check if step needs a reminder
          if (step.rappel === true || step.rappel === 1 || step.rappel === "true") {
            const target = dayjs(step.targetDate).startOf('day');
            
            const isToday = target.isSame(today, 'day');
            const isTomorrow = target.isSame(tomorrow, 'day');

            if (isToday || isTomorrow) {
              const timing = isToday ? "Aujourd'hui" : "Demain";
              await this.triggerAlertForStep(step, relatedEventId, documentRef, timing);
            }
          }
        }
      }
    } catch (error) {
      console.error('[AlertEngine] Error scanning alerts:', error);
    }
  }

  async triggerAlertForStep(step, evenement_id, documentRef, timing) {
    try {
      const configs = await DestinataireAlerte.findAll({
        where: {
          evenement_id,
          alert_calendrier: true
        },
        include: [{ model: Destinataire, as: 'destinataire' }]
      });

      for (const config of configs) {
        const dest = config.destinataire;
        if (!dest || !dest.email) continue;
        
        const subject = `[Rappel Opération] ${documentRef} : Étape attendue ${timing.toLowerCase()}`;
        const message = `Bonjour ${dest.nom},\n\nCe message est un rappel concernant l'opération ${documentRef}.\nL'étape "${step.label}" est prévue pour ${timing} (${dayjs(step.targetDate).format('DD/MM/YYYY')}).\n\nCordialement,\nNeno Manager`;

        await emailService.sendEmailWithAttachment({
          to: dest.email,
          subject,
          body: message,
          filename: 'Rappel.txt',
          content: message
        });
        console.log(`[AlertEngine] Sent alert to ${dest.email} for step ${step.label} (${documentRef})`);
      }
    } catch (err) {
      console.error('[AlertEngine] Error sending alert:', err);
    }
  }
}

module.exports = new AlertEngine();
