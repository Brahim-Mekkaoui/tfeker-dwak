const axios = require('axios');
const fs = require('fs');
const path = require('path');

/**
 * Service WhatsApp pour l'API Meta Cloud
 * Gère l'envoi de messages vocaux via WhatsApp
 */
class WhatsAppService {
  constructor() {
    this.baseUrl = 'https://graph.facebook.com/v18.0';
    this.phoneNumberId = process.env.PHONE_NUMBER_ID;
    this.accessToken = process.env.ACCESS_TOKEN;
  }

  /**
   * Upload un fichier audio sur les serveurs Meta
   * @param {string} audioPath - Chemin local du fichier audio
   * @returns {Promise<string>} - ID du média uploadé
   */
  async uploadAudio(audioPath) {
    try {
      const formData = new FormData();
      formData.append('file', fs.createReadStream(audioPath));
      formData.append('type', 'audio/mp3');
      formData.append('messaging_product', 'whatsapp');

      const response = await axios.post(
        `${this.baseUrl}/${this.phoneNumberId}/media`,
        formData,
        {
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            ...formData.getHeaders(),
          },
        }
      );

      console.log('✅ Audio uploaded successfully:', response.data.id);
      return response.data.id;
    } catch (error) {
      console.error('❌ Error uploading audio:', error.response?.data || error.message);
      throw new Error('Failed to upload audio to Meta servers');
    }
  }

  /**
   * Envoie un message vocal (note vocale) via WhatsApp
   * @param {string} to - Numéro de téléphone du destinataire (ex: 2126XXXXXXX)
   * @param {string} audioPath - Chemin local du fichier audio MP3
   * @returns {Promise<object>} - Réponse de l'API
   */
  async sendVoiceMessage(to, audioPath) {
    try {
      // Étape 1: Upload le fichier audio
      const mediaId = await this.uploadAudio(audioPath);

      // Étape 2: Envoyer le message avec le média
      const payload = {
        messaging_product: 'whatsapp',
        to: to,
        type: 'audio',
        audio: {
          id: mediaId,
        },
      };

      const response = await axios.post(
        `${this.baseUrl}/${this.phoneNumberId}/messages`,
        payload,
        {
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      console.log(`✅ Voice message sent to ${to}:`, response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error sending voice message:', error.response?.data || error.message);
      throw new Error(`Failed to send voice message: ${error.message}`);
    }
  }

  /**
   * Envoie un message texte simple (fallback si l'audio échoue)
   * @param {string} to - Numéro de téléphone du destinataire
   * @param {string} message - Message texte en Darija
   * @returns {Promise<object>} - Réponse de l'API
   */
  async sendTextMessage(to, message) {
    try {
      const payload = {
        messaging_product: 'whatsapp',
        to: to,
        type: 'text',
        text: {
          body: message,
        },
      };

      const response = await axios.post(
        `${this.baseUrl}/${this.phoneNumberId}/messages`,
        payload,
        {
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      console.log(`✅ Text message sent to ${to}:`, response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error sending text message:', error.response?.data || error.message);
      throw new Error(`Failed to send text message: ${error.message}`);
    }
  }

  /**
   * Nettoie les fichiers audio temporaires
   * @param {string} audioPath - Chemin du fichier à supprimer
   */
  cleanupAudio(audioPath) {
    try {
      if (fs.existsSync(audioPath)) {
        fs.unlinkSync(audioPath);
        console.log('🗑️ Temporary audio file deleted:', audioPath);
      }
    } catch (error) {
      console.error('⚠️ Error deleting temporary file:', error.message);
    }
  }
}

module.exports = new WhatsAppService();
