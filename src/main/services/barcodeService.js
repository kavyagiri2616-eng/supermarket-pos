const PDFDocument = require('pdfkit');
const bwipjs = require('bwip-js');
const fs = require('fs');
const path = require('path');
const { app } = require('electron');

class BarcodeService {
  /**
   * Generates a PDF with A4 Sticker sheet format (e.g. 3 columns x 8 rows)
   */
  async generateLabelsPDF(products, options = {}) {
    return new Promise(async (resolve, reject) => {
      try {
        const doc = new PDFDocument({ size: 'A4', margin: 20 });
        const filepath = path.join(app.getPath('downloads'), `Labels_${Date.now()}.pdf`);
        const stream = fs.createWriteStream(filepath);
        
        doc.pipe(stream);

        // A4 Dimensions: ~595 x 842 points
        const cols = 3;
        const rows = 8;
        const labelWidth = 175;
        const labelHeight = 90;
        const marginX = 25;
        const marginY = 30;

        let colIdx = 0;
        let rowIdx = 0;

        for (const prod of products) {
          const copies = options.copies || 1;
          for (let i = 0; i < copies; i++) {
            if (colIdx >= cols) {
              colIdx = 0;
              rowIdx++;
            }
            if (rowIdx >= rows) {
              doc.addPage();
              colIdx = 0;
              rowIdx = 0;
            }

            const x = marginX + (colIdx * (labelWidth + 10));
            const y = marginY + (rowIdx * (labelHeight + 10));

            // Draw Label Border
            doc.rect(x, y, labelWidth, labelHeight).stroke('#ccc');

            // Product Name
            doc.fontSize(10).fillColor('black').text(prod.name.substring(0, 25), x + 5, y + 5, { width: labelWidth - 10, align: 'center' });
            
            // Generate Barcode Buffer
            if (prod.barcode) {
              try {
                const png = await bwipjs.toBuffer({
                  bcid: 'code128',
                  text: prod.barcode,
                  scale: 3,
                  height: 10,
                  includetext: true,
                  textxalign: 'center',
                });
                doc.image(png, x + 15, y + 25, { width: labelWidth - 30, height: 35 });
              } catch (e) {
                console.error("Barcode generation failed for", prod.barcode, e);
              }
            }

            // Price
            doc.fontSize(12).font('Helvetica-Bold').text(`MRP: Rs ${prod.mrp}`, x + 5, y + 70, { width: labelWidth - 10, align: 'center' });

            colIdx++;
          }
        }

        doc.end();

        stream.on('finish', () => resolve(filepath));
        stream.on('error', (err) => reject(err));
      } catch (err) {
        reject(err);
      }
    });
  }
}

module.exports = new BarcodeService();
