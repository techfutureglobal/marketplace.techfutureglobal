// ==============================================================================
// Support Tickets & Dispute Resolution Controller
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// ==============================================================================

import { v4 as uuidv4 } from 'uuid';

export const supportStore = {
  tickets: [
    {
      id: 'ticket-101',
      ticket_code: 'TCK-892101',
      user_id: 'admin-001',
      username: 'admin',
      user_role: 'admin',
      subject: 'Welcome to MicroJob BD Support Desk',
      category: 'general',
      priority: 'low',
      status: 'resolved',
      created_at: new Date(Date.now() - 86400000).toISOString(),
      updated_at: new Date().toISOString()
    }
  ],
  messages: [
    {
      id: 'msg-101',
      ticket_id: 'ticket-101',
      sender_id: 'admin-001',
      sender_username: 'Support Desk',
      sender_role: 'admin',
      message: 'Hello! Our support staff is online to assist buyers and freelancers 24/7 with payments, order tracking, and account questions.',
      attachment_url: '',
      created_at: new Date(Date.now() - 86400000).toISOString()
    }
  ]
};

/**
 * Get User Tickets (or All Tickets for Admin)
 */
export const getTickets = (req, res) => {
  const user = req.user;
  let list = supportStore.tickets;

  if (user.role !== 'admin') {
    list = list.filter(t => t.user_id === user.id);
  }

  return res.status(200).json({
    success: true,
    tickets: list
  });
};

/**
 * Create Support Ticket
 */
export const createTicket = (req, res) => {
  const user = req.user;
  const { subject, category, priority, message } = req.body;

  if (!subject || !category || !message) {
    return res.status(400).json({ success: false, message: 'Subject, Category, and Initial Message are required.' });
  }

  const ticketId = uuidv4();
  const ticketCode = 'TCK-' + Math.floor(100000 + Math.random() * 900000);

  const newTicket = {
    id: ticketId,
    ticket_code: ticketCode,
    user_id: user.id,
    username: user.username,
    user_role: user.role,
    subject,
    category,
    priority: priority || 'medium',
    status: 'open',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };

  const initialMsg = {
    id: uuidv4(),
    ticket_id: ticketId,
    sender_id: user.id,
    sender_username: user.username,
    sender_role: user.role,
    message,
    attachment_url: '',
    created_at: new Date().toISOString()
  };

  supportStore.tickets.unshift(newTicket);
  supportStore.messages.push(initialMsg);

  return res.status(201).json({
    success: true,
    message: `Support ticket #${ticketCode} opened. Our team will review your message shortly.`,
    ticket: newTicket
  });
};

/**
 * Get Ticket Messages
 */
export const getTicketMessages = (req, res) => {
  const { ticketId } = req.params;
  const msgs = supportStore.messages.filter(m => m.ticket_id === ticketId);

  return res.status(200).json({
    success: true,
    messages: msgs
  });
};

/**
 * Send Message to Ticket
 */
export const sendTicketMessage = (req, res) => {
  const { ticketId } = req.params;
  const { message, attachment_url } = req.body;
  const user = req.user;

  if (!message) {
    return res.status(400).json({ success: false, message: 'Message text cannot be empty.' });
  }

  const ticket = supportStore.tickets.find(t => t.id === ticketId);
  if (!ticket) {
    return res.status(404).json({ success: false, message: 'Ticket not found.' });
  }

  const newMsg = {
    id: uuidv4(),
    ticket_id: ticketId,
    sender_id: user.id,
    sender_username: user.username,
    sender_role: user.role,
    message,
    attachment_url: attachment_url || '',
    created_at: new Date().toISOString()
  };

  supportStore.messages.push(newMsg);
  ticket.updated_at = new Date().toISOString();
  if (user.role === 'admin' && ticket.status === 'open') {
    ticket.status = 'in_progress';
  }

  return res.status(201).json({
    success: true,
    message: 'Message sent.',
    chat_message: newMsg
  });
};
