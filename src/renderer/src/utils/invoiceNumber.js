import { getCurrentFinancialYear } from './financialYear';

export const generateInvoiceNumber = (sequenceNumber, prefix = 'INV') => {
  const fy = getCurrentFinancialYear();
  // e.g. INV/23-24/000001
  const paddedSequence = String(sequenceNumber).padStart(6, '0');
  return `${prefix}/${fy}/${paddedSequence}`;
};
