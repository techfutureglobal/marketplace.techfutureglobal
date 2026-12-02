// ==============================================================================
// Support & Dispute Resolution Page
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Solid colors, zero gradients, vector icons only.
// ==============================================================================

import React, { useState, useEffect } from 'react';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useNotification } from '../context/NotificationContext.jsx';
import { Navbar } from '../components/common/Navbar.jsx';
import { Footer } from '../components/common/Footer.jsx';
import { TableSkeleton } from '../components/common/Skeleton.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { MessageSquare, PlusCircle, Send, Clock, CheckCircle } from 'lucide-react';

export const SupportTicketsPage = () => {
  const { user, isAuthenticated } = useAuth();
  const { showToast, showAlertModal } = useNotification();

  const [tickets, setTickets] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const [newSubject, setNewSubject] = useState('');
  const [newCategory, setNewCategory] = useState('payment');
  const [newPriority, setNewPriority] = useState('medium');
  const [newMessage, setNewMessage] = useState('');
  const [replyMessage, setReplyMessage] = useState('');
  const [isSending, setIsSending] = useState(false);

  const fetchTickets = async () => {
    setIsLoading(true);
    try {
      const res = await api.getTickets();
      if (res.success) {
        setTickets(res.tickets || []);
        if (res.tickets?.length > 0 && !selectedTicket) {
          loadTicketMessages(res.tickets[0]);
        }
      }
    } catch (err) {
      setTickets([]);
    } finally {
      setIsLoading(false);
    }
  };

  const loadTicketMessages = async (ticket) => {
    setSelectedTicket(ticket);
    try {
      const res = await api.getTicketMessages(ticket.id);
      if (res.success) setMessages(res.messages || []);
    } catch (err) {
      setMessages([]);
    }
  };

  useEffect(() => {
    if (isAuthenticated) fetchTickets();
  }, [isAuthenticated]);

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    if (!newSubject || !newMessage) {
      showToast('Subject and message are required.', 'warning');
      return;
    }

    try {
      const res = await api.createTicket({
        subject: newSubject.trim(),
        category: newCategory,
        priority: newPriority,
        message: newMessage.trim()
      });

      if (res.success) {
        showToast('Ticket created successfully!', 'success');
        setShowCreateModal(false);
        setNewSubject('');
        setNewMessage('');
        fetchTickets();
      }
    } catch (err) {
      showToast(err.message || 'Failed to create ticket.', 'danger');
    }
  };

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!replyMessage.trim() || !selectedTicket) return;

    setIsSending(true);
    try {
      const res = await api.sendTicketMessage(selectedTicket.id, {
        message: replyMessage.trim()
      });

      if (res.success) {
        setReplyMessage('');
        loadTicketMessages(selectedTicket);
      }
    } catch (err) {
      showToast(err.message || 'Failed to send message.', 'danger');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#0b0f19] text-slate-900 dark:text-gray-100 transition-colors">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              Customer Support & Dispute Desk
            </h1>
            <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
              Open a ticket for payment discrepancies, task disputes, or account questions
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded transition-colors shadow-sm self-start sm:self-auto"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Open Support Ticket</span>
          </button>
        </div>

        {/* 2-Column Split: Tickets List on Left, Chat Thread on Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded-lg overflow-hidden shadow-sm">
            <div className="p-4 border-b border-slate-200 dark:border-gray-800 bg-slate-50 dark:bg-gray-950 font-bold text-xs uppercase tracking-wider text-slate-600 dark:text-gray-400">
              My Support Tickets
            </div>

            {isLoading ? (
              <div className="p-4">
                <TableSkeleton rows={3} cols={2} />
              </div>
            ) : tickets.length === 0 ? (
              <div className="p-8">
                <EmptyState
                  title="No support tickets"
                  description="Click Open Support Ticket above to start a conversation with our helpdesk."
                />
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-gray-800 max-h-[500px] overflow-y-auto">
                {tickets.map(t => {
                  const isSelected = selectedTicket?.id === t.id;
                  return (
                    <div
                      key={t.id}
                      onClick={() => loadTicketMessages(t)}
                      className={`p-4 cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-teal-50 dark:bg-teal-950/40 border-l-4 border-teal-700'
                          : 'hover:bg-slate-50 dark:hover:bg-gray-800/40'
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <span className="font-mono text-xs font-bold text-slate-800 dark:text-gray-200">
                          #{t.ticket_code}
                        </span>
                        <span className={`px-2 py-0.5 text-[10px] font-bold rounded uppercase ${
                          t.status === 'open' ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300' :
                          t.status === 'resolved' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' :
                          'bg-slate-100 text-slate-600 dark:bg-gray-800'
                        }`}>
                          {t.status}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-1 line-clamp-1">
                        {t.subject}
                      </h4>
                      <div className="flex justify-between items-center text-[11px] text-slate-400 mt-2">
                        <span className="uppercase font-semibold">{t.category}</span>
                        <span>{new Date(t.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Column: Chat Messages Thread */}
          <div className="lg:col-span-7 bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded-lg overflow-hidden shadow-sm flex flex-col h-[560px]">
            {selectedTicket ? (
              <>
                <div className="p-4 border-b border-slate-200 dark:border-gray-800 bg-slate-50 dark:bg-gray-950 flex justify-between items-center">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      #{selectedTicket.ticket_code}: {selectedTicket.subject}
                    </h3>
                    <span className="text-[11px] text-slate-400">
                      Priority: {selectedTicket.priority} • Category: {selectedTicket.category}
                    </span>
                  </div>
                  <span className="text-xs font-bold px-2 py-0.5 rounded uppercase bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300">
                    {selectedTicket.status}
                  </span>
                </div>

                <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50/50 dark:bg-gray-950/20">
                  {messages.map(m => {
                    const isMe = m.sender_id === user?.id;
                    return (
                      <div
                        key={m.id}
                        className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                      >
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mb-1">
                          <span className="font-bold text-slate-700 dark:text-gray-300">{m.sender_username}</span>
                          <span>({m.sender_role})</span>
                          <span>• {new Date(m.created_at).toLocaleTimeString()}</span>
                        </div>
                        <div className={`p-3 rounded-lg text-sm max-w-md ${
                          isMe
                            ? 'bg-teal-700 text-white rounded-br-none'
                            : 'bg-white dark:bg-gray-800 text-slate-900 dark:text-gray-100 border border-slate-200 dark:border-gray-700 rounded-bl-none shadow-sm'
                        }`}>
                          {m.message}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <form onSubmit={handleSendReply} className="p-3 border-t border-slate-200 dark:border-gray-800 flex gap-2">
                  <input
                    type="text"
                    value={replyMessage}
                    onChange={(e) => setReplyMessage(e.target.value)}
                    placeholder="Type your message..."
                    className="flex-1 px-3 py-2 rounded bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-teal-600"
                  />
                  <button
                    type="submit"
                    disabled={isSending || !replyMessage.trim()}
                    className="px-4 py-2 bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold rounded flex items-center gap-1.5 disabled:opacity-50"
                  >
                    <Send className="w-4 h-4" />
                    <span>Send</span>
                  </button>
                </form>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center p-8 text-center text-slate-400">
                Select a ticket from the left to view the message history
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default SupportTicketsPage;
