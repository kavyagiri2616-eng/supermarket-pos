export const calculateGST = (amount, rate, inclusive = false) => {
  if (inclusive) {
    const baseAmount = amount / (1 + (rate / 100));
    const gstAmount = amount - baseAmount;
    return {
      baseAmount: Number(baseAmount.toFixed(2)),
      gstAmount: Number(gstAmount.toFixed(2)),
      cgst: Number((gstAmount / 2).toFixed(2)),
      sgst: Number((gstAmount / 2).toFixed(2)),
      totalAmount: Number(amount.toFixed(2))
    };
  } else {
    const gstAmount = amount * (rate / 100);
    const totalAmount = amount + gstAmount;
    return {
      baseAmount: Number(amount.toFixed(2)),
      gstAmount: Number(gstAmount.toFixed(2)),
      cgst: Number((gstAmount / 2).toFixed(2)),
      sgst: Number((gstAmount / 2).toFixed(2)),
      totalAmount: Number(totalAmount.toFixed(2))
    };
  }
};
