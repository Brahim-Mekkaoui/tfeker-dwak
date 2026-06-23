const express = require('express');
const reminderController = require('../controllers/reminder.controller');

const router = express.Router();

/**
 * Routes API pour les rappels de médicaments
 * Toutes les routes sont protégées par authentification admin (middleware dans server.js)
 */

// GET /api/reminders - Récupérer tous les rappels
router.get('/reminders', reminderController.getAllReminders);

// GET /api/reminders/:id - Récupérer un rappel par ID
router.get('/reminders/:id', reminderController.getReminderById);

// POST /api/reminders - Créer un nouveau rappel
router.post('/reminders', reminderController.createReminder);

// PUT /api/reminders/:id - Mettre à jour un rappel
router.put('/reminders/:id', reminderController.updateReminder);

// DELETE /api/reminders/:id - Supprimer un rappel
router.delete('/reminders/:id', reminderController.deleteReminder);

// POST /api/reminders/:id/toggle - Activer/désactiver un rappel
router.post('/reminders/:id/toggle', reminderController.toggleReminder);

// POST /api/reminders/:id/retry - Réessayer un rappel échoué
router.post('/reminders/:id/retry', reminderController.retryFailedReminder);

module.exports = router;
