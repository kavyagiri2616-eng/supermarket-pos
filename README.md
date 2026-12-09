# SuperMarket POS — Indian Supermarket Billing System

An offline-first desktop Point-of-Sale (POS) and store management application for Indian supermarkets, built with Electron, React, Vite, and SQLite.

## Features

- **Fast POS Billing & Keyboard Shortcuts:** Dedicated billing screen with `F2`–`F12` shortcuts (new bill, product search, customer lookup, discounts, hold/resume bills, payment, and reprint last invoice).
- **Indian GST & UPI Support:** Built-in GST calculation, GST reporting, and dynamic UPI QR code generation for checkout.
- **Barcode & Label Management:** Camera/scanner barcode lookup, barcode generation (`bwip-js`), and custom label printing.
- **Thermal & PDF Invoicing:** Receipt printing via `node-thermal-printer` and PDF invoice generation via `pdfkit`.
- **Inventory, Vendors & Purchase Orders:** Product catalog, bulk Excel/CSV import (`exceljs`, `papaparse`), stock adjustments, low-stock alerts, vendor management, and purchase orders.
- **Cash Drawer & Financial Year Rotation:** Cash reconciliation, sales/profit analytics (`recharts`), automated backups, role-based access control, and April 1 financial year database rotation.

## Tech Stack

- **Desktop & Build:** Electron, `electron-vite`, `electron-builder`
- **Frontend:** React 19, React Router, Recharts
- **Local Database:** SQLite (`better-sqlite3`) with automatic migrations and seed data
- **Utilities:** `pdfkit`, `exceljs`, `qrcode`, `bwip-js`, `html5-qrcode`, `node-thermal-printer`, `bcryptjs`

## Project Structure

```text
supermarket-pos/
├── src/
│   ├── main/
│   │   ├── index.js          # Electron main process, window & menu shortcuts
│   │   ├── database/         # SQLite connection, migrations, seed & year rotation
│   │   ├── ipc/              # IPC handlers (billing, inventory, auth, reports, etc.)
│   │   └── services/         # Business logic (GST, UPI, PDF, thermal print, backup)
│   ├── preload/
│   │   └── index.js          # Context-isolated preload bridge
│   └── renderer/
│       └── src/              # React pages, components, contexts & hooks
├── electron.vite.config.mjs
└── package.json
```

## Getting Started

1. **Clone the repository**
   ```bash
   git clone https://github.com/giridharangd262008-cpu/supermarket-pos.git
   cd supermarket-pos
   ```

2. **Install dependencies**
   > Requires Node.js (v22 recommended) and native build tools for `better-sqlite3`.
   ```bash
   npm install
   ```

3. **Run in development mode**
   ```bash
   npm run dev
   ```

4. **Build for production**
   ```bash
   npm run build
   npm run dist
   ```
