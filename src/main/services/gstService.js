module.exports = {
  roundToTwo(num) {
    return Math.round((num + Number.EPSILON) * 100) / 100;
  },

  /**
   * Calculate GST for a single item where sellingPrice is GST-inclusive.
   */
  calculateItemGST(sellingPrice, gstRate, quantity, isInterState = false, discount = 0) {
    const discountedPrice = sellingPrice - discount;
    const taxableValue = this.roundToTwo((discountedPrice / (1 + gstRate / 100)) * quantity);
    const totalTax = this.roundToTwo((discountedPrice * quantity) - taxableValue);
    const totalWithTax = this.roundToTwo(discountedPrice * quantity);

    let cgstRate = 0, cgstAmount = 0, sgstRate = 0, sgstAmount = 0, igstRate = 0, igstAmount = 0, cessAmount = 0;

    if (isInterState) {
      igstRate = gstRate;
      igstAmount = totalTax;
    } else {
      cgstRate = gstRate / 2;
      sgstRate = gstRate / 2;
      cgstAmount = this.roundToTwo(totalTax / 2);
      sgstAmount = totalTax - cgstAmount;
    }

    return {
      taxableValue,
      cgstRate, cgstAmount,
      sgstRate, sgstAmount,
      igstRate, igstAmount,
      cessAmount,
      totalTax,
      totalWithTax
    };
  },

  /**
   * Calculate GST for the entire cart
   */
  calculateCartGST(items, isInterState = false) {
    let subtotal = 0, totalCGST = 0, totalSGST = 0, totalIGST = 0, totalCess = 0, grandTotal = 0;

    const processedItems = items.map(item => {
      const discount = item.discount || item.discount_amount || 0;
      const sellingPrice = item.sellingPrice ?? item.selling_price ?? item.price ?? 0;
      const gstRate = item.gstRate ?? item.gst_rate ?? 0;
      const quantity = item.quantity ?? item.qty ?? 1;

      const gstDetails = this.calculateItemGST(sellingPrice, gstRate, quantity, isInterState, discount);
      
      subtotal += gstDetails.taxableValue;
      totalCGST += gstDetails.cgstAmount;
      totalSGST += gstDetails.sgstAmount;
      totalIGST += gstDetails.igstAmount;
      totalCess += gstDetails.cessAmount;
      grandTotal += gstDetails.totalWithTax;

      return {
        ...item,
        gstDetails
      };
    });

    return {
      items: processedItems,
      subtotal: this.roundToTwo(subtotal),
      totalCGST: this.roundToTwo(totalCGST),
      totalSGST: this.roundToTwo(totalSGST),
      totalIGST: this.roundToTwo(totalIGST),
      totalCess: this.roundToTwo(totalCess),
      grandTotal: this.roundToTwo(grandTotal)
    };
  },

  /**
   * Aggregate HSN summary for GST filing
   */
  getHSNSummary(items) {
    const summary = {};
    for (const item of items) {
      const hsn = item.hsnCode || 'Unknown';
      if (!summary[hsn]) {
        summary[hsn] = {
          hsnCode: hsn,
          taxableValue: 0,
          cgstAmount: 0,
          sgstAmount: 0,
          igstAmount: 0,
          totalTax: 0
        };
      }
      summary[hsn].taxableValue += item.gstDetails.taxableValue;
      summary[hsn].cgstAmount += item.gstDetails.cgstAmount;
      summary[hsn].sgstAmount += item.gstDetails.sgstAmount;
      summary[hsn].igstAmount += item.gstDetails.igstAmount;
      summary[hsn].totalTax += item.gstDetails.totalTax;
    }

    return Object.values(summary).map(hsnRow => ({
      ...hsnRow,
      taxableValue: this.roundToTwo(hsnRow.taxableValue),
      cgstAmount: this.roundToTwo(hsnRow.cgstAmount),
      sgstAmount: this.roundToTwo(hsnRow.sgstAmount),
      igstAmount: this.roundToTwo(hsnRow.igstAmount),
      totalTax: this.roundToTwo(hsnRow.totalTax)
    }));
  }
};
