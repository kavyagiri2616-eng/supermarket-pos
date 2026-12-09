// This is a stub for Razorpay / PhonePe UPI Integration
// In production, this would call the merchant's API to generate a dynamic intent URI

module.exports = {
  async generateDynamicQR(amount, orderId, merchantVpa = 'supermarket@upi', merchantName = 'Supermarket POS') {
    // Standard UPI intent URI format
    // upi://pay?pa=<vpa>&pn=<name>&am=<amount>&tr=<orderId>&cu=INR
    
    const vpa = encodeURIComponent(merchantVpa);
    const name = encodeURIComponent(merchantName);
    const tr = encodeURIComponent(orderId);
    
    const upiUri = \`upi://pay?pa=\${vpa}&pn=\${name}&am=\${amount.toFixed(2)}&tr=\${tr}&cu=INR\`;
    return upiUri;
  }
};
