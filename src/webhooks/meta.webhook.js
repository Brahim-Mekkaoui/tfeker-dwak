/**
 * Webhook Meta pour WhatsApp Cloud API
 * Gère la validation du webhook et la réception des statuts de messages
 */

/**
 * Valide le webhook Meta (GET /webhook)
 * Meta envoie une requête GET avec hub.mode, hub.verify_token, hub.challenge
 */
function verifyWebhook(req, res) {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  const VERIFY_TOKEN = process.env.VERIFY_TOKEN;

  if (mode && token) {
    if (mode === 'subscribe' && token === VERIFY_TOKEN) {
      console.log('✅ Webhook verified successfully');
      res.status(200).send(challenge);
    } else {
      console.log('❌ Webhook verification failed');
      res.sendStatus(403);
    }
  } else {
    res.sendStatus(400);
  }
}

/**
 * Traite les événements webhook (POST /webhook)
 * Reçoit les statuts de livraison des messages WhatsApp
 */
function handleWebhookEvent(req, res) {
  try {
    const body = req.body;

    // Vérifier si c'est un événement WhatsApp
    if (body.object === 'whatsapp_business_account') {
      const entries = body.entry;

      entries.forEach((entry) => {
        const changes = entry.changes;

        changes.forEach((change) => {
          if (change.field === 'messages') {
            // Message reçu (non utilisé dans cette version)
            console.log('📩 Message received:', change.value);
          } else if (change.field === 'message_delivery') {
            // Statut de livraison d'un message
            const messageStatus = change.value;
            console.log('📬 Message delivery status:', messageStatus.status);
            
            // Ici, on pourrait loguer le statut ou mettre à jour la base de données
            // Pour l'instant, on logue simplement
          }
        });
      });

      res.status(200).send('OK');
    } else {
      res.sendStatus(404);
    }
  } catch (error) {
    console.error('❌ Error handling webhook event:', error);
    res.sendStatus(500);
  }
}

module.exports = {
  verifyWebhook,
  handleWebhookEvent,
};
