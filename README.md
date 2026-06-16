# 🛒 EH Neighbourhood Group Buying Portal (EH 邻里拼单平台)

An elegant, highly-optimized, mobile-first full-fidelity simulation web application designed to orchestrate and simplify community group-buying (Group Buying / 社区拼单) for housing estates, apartments, and neighborhoods. 

Featuring direct role-switching between **Organizers (团长)** and **Residents (街坊)**, dynamic tiered discount indicators, a realistic dotted-border digital billing checkout system, and cross-browser sandbox state managers.

---

## 🎨 Creative Preview Highlights

- **Dynamic Tiered Group Buy Discounts**: Collective neighbourhood bulk orders systematically unlock progressive discounts (e.g., 5% → 10% → 15% → 20% OFF) for everyone in the pool automatically.
- **Interactive Tenant Portal**: Choose simulated resident IDs (e.g., Derick Lim, Aunty Julie, Kent, Mei Ling) or register your personal unit. Use earned 🪙 coins to offset total checkout order pricings.
- **Skeuomorphic Print Receipt**: Generate beautifully rendered paper receipts with retro-dashed dividers, customized breakdown calculations, and a high-fidelity procedural CSS barcode.
- **Global Sandbox controls**: Modify items or rooms freely, backup/export your progress to a JSON snippet, share with others, or restore original clean presets at any time.
- **Multi-lingual Support**: Full dynamic translation matrices available between English, 简体中文, and Bahasa Melayu.

---

## 📂 Project Structure & Architecture

Built with **React 18**, **TypeScript**, and **Tailwind CSS**. Designed for high modularity:

```bash
├── src/
│   ├── App.tsx                  # Main frame, routing, navigation state, and receipt overlay modals
│   ├── types.ts                 # Strongly-typed schema definitions for Products, Rooms, Orders and Users
│   ├── mockData.ts              # Baseline catalog items, interactive campaigns, and simulated history logs
│   ├── index.css                # Global styles, scrollbars, and customized custom layout classes
│   └── components/
│       ├── AuthPortal.tsx         # Identity switcher & brand new neighbor register handlers
│       ├── LeaderView.tsx         # Leader dashboard (Campaign builder, Order verifications, Custom pricing configs)
│       ├── NeighborView.tsx       # Neighbor view (Product marketplace, Live progress tiers, Checkout cart)
│       ├── GlobalProductManager.tsx # Joint catalog organizer for adding new farm Sourcing items
│       ├── CountdownTimer.tsx     # Time-capsule deadline status tickers (Active / Ended / Archived status)
│       └── TngQrModal.tsx         # Dynamic Touch 'n Go / payment barcode gateway for uploads
```

---

## 🚀 Quick Setup & Installation

Follow these quick commands to spin up the development workspace on your local terminal:

### 1. Prerequisites
Ensure you have [Node.js](https://nodejs.org/) (v18 or higher) and `npm` installed.

### 2. Install Project Dependencies
```bash
npm install
```

### 3. Run Development Server
Spins up a lightweight Vite server with Hot Module Replacement:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) (or the port specified by the Vite console output) in your web browser.

### 4. Build for Production
Compiles optimized static assets with minification into the `dist/` directory:
```bash
npm run build
```

---

## 🛡️ Best-Practice GitHub `.gitignore` Choices

The configuration in our `.gitignore` protects your workspace and keeps the repository lightweight:

| Ignored Rule | Description |
| :--- | :--- |
| `node_modules/` | Excludes deep nested library dependencies. Standard practice. |
| `dist/` or `build/` | Excludes compiled static bundles. Build folders should be generated fresh on CI/CD pipelines (e.g. Netlify, Vercel, Cloud Run). |
| `.env*` (Except `.env.example`) | Prevents committing active API secrets, private databases, or environment keys to public source code repositories. |
| `*.log` | Excludes local error logging outputs. |
| `.DS_Store` | Excludes macOS workspace index cache files. |

---

## 🧑‍💻 How to Populate Your Own Catalog as Initial Defaults?

If you have carefully curated custom commodities (such as *Farm Fresh Milk*, *Pure Veggies*, or special local campaigns) and want them to always stand as the permanent default options when sharing links, you have two options:

### Option A: The Sandbox Export/Import (Easiest)
1. Go to the app, log in as any user, click **Settings** (Tab 3: Settings -> Resident Profile or Sandbox Controls).
2. Inside **Sandbox Controls (测试沙盒控制)**, click **Backup/Export (备份/导出当前数据 JSON)**.
3. Copy the generated JSON block. You can paste this payload directly into any other device's Sandbox importer to load your customized universe instantly!

### Option B: Hardcoding Defaults in Source Code
Paste your exported JSON parameters directly into the initialized arrays located inside `/src/mockData.ts` (specifically `INITIAL_PRODUCTS` and `INITIAL_ROOMS`). This permanently changes the absolute default fallback catalog of the application to align with your neighborhood's products!

---

## 📄 License
This interactive prototype application is built under the MIT guidelines for neighborly cooperation and shared community resources. Enjoy sharing! 🥬🛒
