# Apex Logistics Inventory Dashboard MVP

A simple Next.js MVP built to demonstrate server-side pagination, advanced column filtering, debounced global search, sortable table headers, analytics widgets, and CSV export for large inventory datasets.

## Features

- Server-side pagination: only 50 rows fetched at a time
- Column-specific filters: category dropdown, stock slider, price range
- Debounced global search with 500ms delay
- Sortable table headers with sticky header UX
- Analytics dashboard with KPI cards and charts
- CSV export: download filtered table data for offline access

## Run locally

1. Install dependencies

```bash
npm install
```

2. Start development server

```bash
npm run dev
```

3. Open http://localhost:3000 (or 3001 if 3000 is in use)

## Notes

The backend API lives at `pages/api/inventory.ts` and generates inventory data in memory, so no database setup is required for the MVP.
