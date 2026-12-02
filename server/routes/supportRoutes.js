// ==============================================================================
// Support Ticket Routes
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// ==============================================================================

import express from 'express';
import { getTickets, createTicket, getTicketMessages, sendTicketMessage } from '../controllers/supportController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.get('/tickets', authenticate, getTickets);
router.post('/tickets', authenticate, createTicket);
router.get('/tickets/:ticketId/messages', authenticate, getTicketMessages);
router.post('/tickets/:ticketId/messages', authenticate, sendTicketMessage);

export default router;
