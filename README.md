# Bull AI - Equity Research Report Generator

A full-stack web application that takes a company's financial context document (PDF, CSV, TXT) and generates a downloadable, print-ready, 4-page PDF research report matching Geojit's design.

## Features
- **File Upload & Validation**: Supports PDF, CSV, and plain TXT files.
- **AI Data Extraction**: Uses Gemini AI to parse context files and extract structured financial fields matching the report layout.
- **Dynamic Charts**: Embeds high-fidelity, dual-axis line and bar charts (Revenue, GOV, EBITDA, PAT, and Recommendation history) rendered in high resolution.
- **Pixel-Perfect PDF**: Uses Puppeteer headless browser to render custom A4 HTML/CSS templates with exact styling, page breaks, and colors matching the original document.

---

## Tech Stack
### Frontend
- React (Vite)
- Tailwind CSS v4 (styling)
- Lucide React (icons)

### Backend
- Node.js & Express
- Multer (file upload handling)
- PDF-Parse (raw PDF text extraction)
- PapaParse (CSV to JSON data mapping)
- Puppeteer (A4 print layout PDF rendering)
- Google Generative AI Node SDK (Gemini AI integration)

---

## Where the Template Fields are Defined
- **Template Layout**: Defined in [`backend/templates/reportTemplate.js`](file:///c:/Users/Dell/Downloads/koding%2520repos/bullai/backend/templates/reportTemplate.js).
- **JSON Schema / LLM Prompts**: Defined inside [`backend/services/llm/llmService.js`](file:///c:/Users/Dell/Downloads/koding%2520repos/bullai/backend/services/llm/llmService.js). Every table (Profit & Loss, Balance Sheet, Cash Flow, Ratios, Estimates, Consolidated Quarterly) and metadata label maps directly to a JSON property extracted from the uploaded context documents.

---

## How to Run

### 1. Prerequisites
Ensure you have [Node.js](https://nodejs.org) installed on your system.

### 2. Configure Backend
1. Go to the `backend` folder.
2. Open the `.env` file:
   ```env
   PORT=5000
   GEMINI_API_KEY=your_gemini_api_key_here
   ```
3. Set your **`GEMINI_API_KEY`**.
4. Install backend dependencies and start the backend:
   ```bash
   npm install
   npm start
   ```

### 3. Configure Frontend
1. Go to the `frontend` folder.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the dev server:
   ```bash
   npm run dev
   ```
4. Open the application in your browser (typically `http://localhost:5173`).
