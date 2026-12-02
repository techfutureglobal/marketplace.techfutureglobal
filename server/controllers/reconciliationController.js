// ==============================================================================
// Financial Reconciliation & Enterprise Reporting Controller
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Audits Mathematical Ledger Integrity and Provides CSV & Formatted Financial Reports.
// ==============================================================================

import { memoryStore } from './authController.js';
import { ordersStore } from './buyerController.js';
import { tasksStore } from './freelancerController.js';
import { walletStore } from './walletController.js';

/**
 * Generate Realtime Mathematical Ledger Audit & Daily Reconciliation Report
 */
export const getReconciliationReport = (req, res) => {
  // Total Buyer Deposits (Approved Payments)
  const totalBuyerDeposits = ordersStore.payments
    .filter(p => p.status === 'approved')
    .reduce((sum, p) => sum + Number(p.amount), 0);

  // Total Freelancer Payouts (Approved Withdrawals Net)
  const totalFreelancerPayouts = walletStore.withdrawals
    .filter(w => w.status === 'approved')
    .reduce((sum, w) => sum + Number(w.net_payout), 0);

  // Total Compulsory Promotion Contributions Retained (10%)
  const totalPromotionContributions = walletStore.withdrawals
    .filter(w => w.status === 'approved')
    .reduce((sum, w) => sum + Number(w.contribution_amount), 0);

  // Total Active Wallet Liabilities (Sum of all user withdrawable balances)
  const totalWithdrawableLiability = Object.values(memoryStore.wallets)
    .reduce((sum, w) => sum + Number(w.withdrawable_balance || 0), 0);

  // Total Active Promotion Balance Liabilities
  const totalPromotionLiability = Object.values(memoryStore.wallets)
    .reduce((sum, w) => sum + Number(w.promotion_balance || 0), 0);

  // Ledger Verification: Sum of all credits vs debits across all transactions
  const totalLedgerCredits = walletStore.transactions
    .filter(t => t.transaction_type === 'credit')
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const totalLedgerDebits = walletStore.transactions
    .filter(t => t.transaction_type === 'debit')
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const netLedgerBalance = totalLedgerCredits - totalLedgerDebits;
  const actualCurrentBalances = totalWithdrawableLiability + totalPromotionLiability;
  const discrepancy = Number(Math.abs(netLedgerBalance - actualCurrentBalances).toFixed(2));
  const isBalanced = discrepancy < 0.05;

  const report = {
    report_date: new Date().toISOString().split('T')[0],
    generated_at: new Date().toISOString(),
    total_buyer_deposits: Number(totalBuyerDeposits.toFixed(2)),
    total_freelancer_payouts: Number(totalFreelancerPayouts.toFixed(2)),
    total_promotion_contributions_retained: Number(totalPromotionContributions.toFixed(2)),
    total_withdrawable_liability: Number(totalWithdrawableLiability.toFixed(2)),
    total_promotion_liability: Number(totalPromotionLiability.toFixed(2)),
    ledger_audit: {
      total_credits: Number(totalLedgerCredits.toFixed(2)),
      total_debits: Number(totalLedgerDebits.toFixed(2)),
      net_ledger_balance: Number(netLedgerBalance.toFixed(2)),
      actual_wallets_balance: Number(actualCurrentBalances.toFixed(2)),
      discrepancy_amount: discrepancy,
      status: isBalanced ? 'balanced' : 'flagged'
    }
  };

  return res.status(200).json({
    success: true,
    report
  });
};

/**
 * Export Financial & Operational Reports to CSV
 */
export const exportReportCsv = (req, res) => {
  const { type } = req.params; // 'payments' | 'orders' | 'tasks' | 'withdrawals' | 'transactions'

  let csvContent = '';
  let filename = `report_${type}_${Date.now()}.csv`;

  if (type === 'payments') {
    csvContent = 'ID,Order Code,Buyer ID,Payment Method,Sender Mobile,Transaction ID,Amount BDT,Status,Date\n';
    ordersStore.payments.forEach(p => {
      csvContent += `"${p.id}","${p.order_code}","${p.buyer_id}","${p.payment_method}","${p.sender_number}","${p.transaction_id}",${p.amount},"${p.status}","${p.created_at}"\n`;
    });
  } else if (type === 'orders') {
    csvContent = 'Order Code,Platform,Task Type,Target Link,Quantity,Unit Price BDT,Total Amount BDT,Completed Qty,Status,Date\n';
    ordersStore.orders.forEach(o => {
      csvContent += `"${o.order_code}","${o.platform}","${o.task_type}","${o.target_link}",${o.quantity},${o.unit_price},${o.total_amount},${o.completed_quantity},"${o.status}","${o.created_at}"\n`;
    });
  } else if (type === 'withdrawals') {
    csvContent = 'Withdrawal Code,User ID,Method,Account Number,Requested BDT,Contribution 10% BDT,Net Payout BDT,Status,Trx Ref,Date\n';
    walletStore.withdrawals.forEach(w => {
      csvContent += `"${w.withdrawal_code}","${w.user_id}","${w.payment_method}","${w.account_number}",${w.requested_amount},${w.contribution_amount},${w.net_payout},"${w.status}","${w.transaction_ref || ''}","${w.created_at}"\n`;
    });
  } else if (type === 'transactions') {
    csvContent = 'TX ID,User ID,Type,Balance Type,Amount BDT,Fee BDT,Balance Before BDT,Balance After BDT,Reference Type,Reference ID,Description,Date\n';
    walletStore.transactions.forEach(t => {
      csvContent += `"${t.id}","${t.user_id}","${t.transaction_type}","${t.balance_type}",${t.amount},${t.fee},${t.balance_before},${t.balance_after},"${t.reference_type}","${t.reference_id}","${t.description.replace(/"/g, '""')}","${t.created_at}"\n`;
    });
  } else {
    return res.status(400).json({ success: false, message: 'Invalid report type requested.' });
  }

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  return res.status(200).send(csvContent);
};
