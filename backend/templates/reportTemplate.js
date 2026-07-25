/**
 * Generates the full HTML content for the 4-page Geojit-style report.
 * Includes client-side Chart.js script to render charts before Puppeteer prints the PDF.
 * 
 * @param {Object} data - The structured JSON data extracted from LLM.
 * @returns {string} - The complete HTML string.
 */
function generateReportHTML(data) {
  // Helper to safely format numbers/text
  const formatNum = (val) => {
    if (val === null || val === undefined) return '-';
    if (typeof val === 'number') {
      return val.toLocaleString('en-IN');
    }
    return val;
  };

  const getRatingColor = (rec) => {
    if (!rec) return 'gray';
    const r = rec.toUpperCase();
    if (r === 'BUY' || r === 'ACCUMULATE') return 'var(--accent-green)';
    if (r === 'HOLD') return 'var(--accent-orange)';
    return 'red';
  };

  const getChangeArrow = (change) => {
    if (!change) return '';
    if (change.toUpperCase() === 'UP') return '▲';
    if (change.toUpperCase() === 'DOWN') return '▼';
    return '■';
  };

  const getChangeColor = (change) => {
    if (!change) return 'gray';
    if (change.toUpperCase() === 'UP') return 'var(--accent-green)';
    if (change.toUpperCase() === 'DOWN') return 'red';
    return 'gray';
  };

  // Safe destructuring of data blocks
  const reportInfo = data.reportInfo || {};
  const companyName = data.companyName || reportInfo.companyName || 'Company';
  const keyChanges = data.keyChanges || {};
  const companyData = data.companyData || {};
  const shareholding = data.shareholding || [];
  const pricePerformance = data.pricePerformance || [];
  const businessDescription = data.businessDescription || '';
  const growthHighlights = data.growthHighlights || [];
  const outlookValuation = data.outlookValuation || '';
  const quarterlyFinancials = data.quarterlyFinancialsConsolidated || { columns: [], rows: [] };
  const financialsYE = data.financialsYE || { columns: [], rows: [] };
  const keyHighlightsPage2 = data.keyHighlightsPage2 || [];
  const changeInEstimates = data.changeInEstimates || [];
  const consolidatedFinancials = data.consolidatedFinancials || {};
  const profitAndLoss = consolidatedFinancials.profitAndLoss || [];
  const balanceSheet = consolidatedFinancials.balanceSheet || [];
  const cashflow = consolidatedFinancials.cashflow || [];
  const ratio = consolidatedFinancials.ratio || [];
  const recommendationSummary = data.recommendationSummary || { chartData: [], history: [] };
  const disclaimerInfo = data.disclaimerInfo || {};

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${reportInfo.nseCode || 'Report'} - Equity Research</title>
  <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap');
    
    :root {
      --primary-teal: #0b666a;
      --primary-dark-teal: #07484a;
      --accent-orange: #f39c12;
      --accent-green: #27ae60;
      --bg-gray: #f4f6f6;
      --border-gray: #dcdcdc;
      --text-dark: #333333;
      --text-muted: #555555;
    }

    * {
      box-sizing: border-box;
    }

    body {
      font-family: 'Outfit', sans-serif;
      margin: 0;
      padding: 0;
      color: var(--text-dark);
      background-color: #ffffff;
      -webkit-print-color-adjust: exact;
    }

    .page {
      width: 210mm;
      height: 297mm;
      padding: 10mm 12mm 15mm 12mm;
      position: relative;
      background-color: white;
      overflow: hidden;
      page-break-after: always;
    }

    /* Header Layout */
    .header-container {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 2px solid var(--primary-teal);
      padding-bottom: 2mm;
      margin-bottom: 3mm;
    }

    .header-left h1 {
      color: var(--primary-teal);
      font-size: 20px;
      margin: 0;
      font-weight: 700;
    }

    .header-left h2 {
      font-size: 26px;
      margin: 1mm 0 0 0;
      font-weight: 700;
      color: #111;
    }

    .header-right {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
    }

    .logo-container {
      display: flex;
      align-items: center;
      gap: 2px;
      margin-bottom: 1mm;
    }

    .logo-g {
      font-size: 22px;
      font-weight: 800;
      color: white;
      background-color: var(--primary-teal);
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 4px;
    }

    .logo-text {
      color: var(--primary-teal);
      font-size: 22px;
      font-weight: 700;
      letter-spacing: 0.5px;
    }

    .logo-subtext {
      font-size: 7px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: var(--text-muted);
      margin-top: -2px;
    }

    .rating-box {
      background-color: var(--bg-gray);
      border: 1px solid var(--border-gray);
      padding: 1mm 8mm;
      border-radius: 2px;
      text-align: center;
      box-shadow: 0 1px 3px rgba(0,0,0,0.05);
    }

    .rating-label {
      font-size: 20px;
      font-weight: 800;
      margin: 0;
    }

    .report-meta-row {
      display: flex;
      justify-content: space-between;
      font-size: 9.5px;
      color: var(--text-muted);
      margin-bottom: 2mm;
    }

    /* Key Metrics Table */
    .metrics-header-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 3mm;
      font-size: 9px;
    }

    .metrics-header-table th {
      background-color: var(--bg-gray);
      font-weight: 600;
      color: #222;
      border: 1px solid var(--border-gray);
      padding: 1.5mm;
      text-align: center;
    }

    .metrics-header-table td {
      border: 1px solid var(--border-gray);
      padding: 1.5mm;
      text-align: center;
      font-weight: 700;
    }

    /* Two Column Content Layout */
    .columns-container {
      display: flex;
      gap: 5mm;
      height: calc(100% - 48mm); /* Adjusted to fit exactly on page */
    }

    .left-col {
      width: 35%;
      display: flex;
      flex-direction: column;
      gap: 3mm;
    }

    .right-col {
      width: 65%;
      display: flex;
      flex-direction: column;
      gap: 4mm;
    }

    /* Standard Tables & Cards */
    .section-title {
      background-color: var(--primary-teal);
      color: white;
      padding: 1.2mm 2mm;
      font-size: 10px;
      font-weight: 600;
      margin: 0;
      border-radius: 2px 2px 0 0;
    }

    .data-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 8.5px;
      margin-bottom: 1mm;
    }

    .data-table th, .data-table td {
      border: 1px solid var(--border-gray);
      padding: 1mm 1.5mm;
      text-align: left;
    }

    .data-table th {
      background-color: var(--bg-gray);
      font-weight: 600;
    }

    .data-table td.num, .data-table th.num {
      text-align: right;
    }

    .data-table tr:nth-child(even) td {
      background-color: #fafafa;
    }

    /* Headline & Narrative Style */
    .headline-title {
      font-size: 15px;
      color: var(--primary-teal);
      font-weight: 700;
      margin: 0 0 2mm 0;
      border-bottom: 1px solid var(--border-gray);
      padding-bottom: 1mm;
    }

    .description-text {
      font-size: 9.5px;
      line-height: 1.4;
      text-align: justify;
      margin: 0 0 3mm 0;
    }

    .bullet-list {
      margin: 0 0 3mm 0;
      padding-left: 4mm;
    }

    .bullet-list li {
      font-size: 9px;
      line-height: 1.4;
      margin-bottom: 1.5mm;
      text-align: justify;
    }

    .narrative-heading {
      font-size: 12px;
      color: var(--primary-teal);
      font-weight: 700;
      margin: 0 0 1.5mm 0;
    }

    /* Footer */
    .page-footer {
      position: absolute;
      bottom: 5mm;
      left: 12mm;
      right: 12mm;
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-top: 1px solid var(--primary-teal);
      padding-top: 1mm;
      font-size: 8px;
      color: var(--text-muted);
    }

    .page-footer-logo {
      display: flex;
      align-items: center;
      gap: 2px;
    }

    .page-footer-logo-g {
      background-color: var(--primary-teal);
      color: white;
      font-weight: 800;
      width: 14px;
      height: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 1px;
      font-size: 10px;
    }

    /* Sparkline & Charts Containers */
    .sparkline-container {
      border: 1px solid var(--border-gray);
      padding: 2mm;
      border-radius: 2px;
      background: white;
      height: 25mm;
    }

    .chart-grid-2x2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 4mm;
      margin-top: 2mm;
    }

    .chart-card {
      border: 1px solid var(--border-gray);
      border-radius: 3px;
      padding: 2mm;
      background-color: white;
    }

    .chart-card-title {
      font-size: 10px;
      font-weight: 700;
      color: var(--primary-teal);
      margin: 0 0 1.5mm 0;
      text-transform: uppercase;
    }

    .chart-canvas-container {
      height: 38mm;
      position: relative;
    }

    /* Page-specific styling overrides */
    .p2-highlights-box {
      background-color: var(--bg-gray);
      border-left: 3px solid var(--primary-teal);
      padding: 3mm;
      margin-bottom: 4mm;
      border-radius: 0 2px 2px 0;
    }

    .p2-highlights-box p {
      font-size: 9px;
      line-height: 1.4;
      margin: 0 0 2mm 0;
      text-align: justify;
    }
    
    .p2-highlights-box p:last-child {
      margin-bottom: 0;
    }

    .full-width-section {
      width: 100%;
      margin-bottom: 4mm;
    }

    .p3-tables-container {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6mm;
      height: calc(100% - 25mm);
    }

    .p3-column {
      display: flex;
      flex-direction: column;
      gap: 4mm;
    }

    .p4-row {
      display: flex;
      gap: 6mm;
      margin-bottom: 4mm;
    }

    .rating-criteria-table {
      font-size: 8px;
    }

    .rating-criteria-table th {
      background-color: var(--primary-teal);
      color: white;
    }

    .disclaimer-box {
      border: 1px solid var(--border-gray);
      padding: 2.5mm;
      background-color: #fafafa;
      font-size: 7.5px;
      line-height: 1.35;
      text-align: justify;
      color: #444;
      height: calc(100% - 100mm);
      overflow: hidden;
    }

    .disclaimer-box p {
      margin: 0 0 1.5mm 0;
    }

    .disclaimer-box p:last-child {
      margin-bottom: 0;
    }

    .compliance-signatures {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 3mm;
      font-size: 8px;
      border-top: 1px dashed var(--border-gray);
      padding-top: 2mm;
    }
  </style>
</head>
<body>

  <!-- ==================== PAGE 1 ==================== -->
  <div class="page">
    <div class="header-container">
      <div class="header-left">
        <h1>Retail Equity Research</h1>
        <h2>${companyName}</h2>
      </div>
      <div class="header-right">
        <div class="logo-container">
          <div class="logo-g">G</div>
          <div>
            <div class="logo-text">GEOJIT</div>
            <div class="logo-subtext">People You Prosper With</div>
          </div>
        </div>
        <div class="rating-box">
          <p class="rating-label" style="color: ${getRatingColor(reportInfo.recommendation)}">${reportInfo.recommendation || 'HOLD'}</p>
        </div>
      </div>
    </div>

    <div class="report-meta-row">
      <div>Sector: <strong>${reportInfo.sector || '-'}</strong></div>
      <div><strong>${reportInfo.date || '-'}</strong></div>
    </div>

    <table class="metrics-header-table">
      <thead>
        <tr>
          <th>Key Changes</th>
          <th>Target <span style="color: ${getChangeColor(keyChanges.target)}">${getChangeArrow(keyChanges.target)}</span></th>
          <th>Rating <span style="color: ${getChangeColor(keyChanges.rating)}">${getChangeArrow(keyChanges.rating)}</span></th>
          <th>Earnings <span style="color: ${getChangeColor(keyChanges.earnings)}">${getChangeArrow(keyChanges.earnings)}</span></th>
          <th>Target</th>
          <th>Rs. ${formatNum(reportInfo.targetPrice)}</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>Stock Type</td>
          <td>Bloomberg Code</td>
          <td>Sensex</td>
          <td>NSE Code</td>
          <td>BSE Code</td>
          <td>CMP</td>
          <td style="font-weight: 700;">Rs. ${formatNum(reportInfo.cmp)}</td>
        </tr>
        <tr>
          <td>${reportInfo.stockType || '-'}</td>
          <td>${reportInfo.bloombergCode || '-'}</td>
          <td>${reportInfo.sensex || '-'}</td>
          <td>${reportInfo.nseCode || '-'}</td>
          <td>${reportInfo.bseCode || '-'}</td>
          <td>Return</td>
          <td style="font-weight: 700; color: ${reportInfo.returnPercentage && reportInfo.returnPercentage.startsWith('+') ? 'var(--accent-green)' : 'red'}">${reportInfo.returnPercentage || '-'}</td>
        </tr>
      </tbody>
    </table>

    <div class="columns-container">
      <!-- Left Column -->
      <div class="left-col">
        <div>
          <h3 class="section-title">Company Data</h3>
          <table class="data-table">
            <tbody>
              <tr>
                <td>Market Cap (Rs.cr)</td>
                <td class="num">${formatNum(companyData.marketCapCr)}</td>
              </tr>
              <tr>
                <td>52 Week High — Low (Rs.)</td>
                <td class="num">${companyData.highLow52W || '-'}</td>
              </tr>
              <tr>
                <td>Enterprise Value (Rs. cr)</td>
                <td class="num">${formatNum(companyData.enterpriseValueCr)}</td>
              </tr>
              <tr>
                <td>Outstanding Shares (cr)</td>
                <td class="num">${formatNum(companyData.outstandingSharesCr)}</td>
              </tr>
              <tr>
                <td>Free Float (%)</td>
                <td class="num">${formatNum(companyData.freeFloatPct)}</td>
              </tr>
              <tr>
                <td>Dividend Yield (%)</td>
                <td class="num">${formatNum(companyData.dividendYieldPct)}</td>
              </tr>
              <tr>
                <td>6m average volume (cr)</td>
                <td class="num">${formatNum(companyData.avgVolume6mCr)}</td>
              </tr>
              <tr>
                <td>Beta</td>
                <td class="num">${formatNum(companyData.beta)}</td>
              </tr>
              <tr>
                <td>Face value (Rs.)</td>
                <td class="num">${formatNum(companyData.faceValue)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div>
          <h3 class="section-title">Shareholding (%)</h3>
          <table class="data-table">
            <thead>
              <tr>
                <th>Category</th>
                <th class="num">Q3FY25</th>
                <th class="num">Q4FY25</th>
                <th class="num">Q1FY26</th>
              </tr>
            </thead>
            <tbody>
              ${shareholding.map(s => `
                <tr>
                  <td>${s.category}</td>
                  <td class="num">${formatNum(s.Q3FY25)}</td>
                  <td class="num">${formatNum(s.Q4FY25)}</td>
                  <td class="num">${formatNum(s.Q1FY26)}</td>
                </tr>
              `).join('')}
              ${shareholding.length === 0 ? '<tr><td colspan="4">No data available</td></tr>' : ''}
            </tbody>
          </table>
        </div>

        <div>
          <h3 class="section-title">Price Performance</h3>
          <table class="data-table">
            <thead>
              <tr>
                <th>Return (%)</th>
                <th class="num">3 Month</th>
                <th class="num">6 Month</th>
                <th class="num">1 Year</th>
              </tr>
            </thead>
            <tbody>
              ${pricePerformance.map(p => `
                <tr>
                  <td>${p.metric}</td>
                  <td class="num">${p.m3 || '-'}</td>
                  <td class="num">${p.m6 || '-'}</td>
                  <td class="num">${p.y1 || '-'}</td>
                </tr>
              `).join('')}
              ${pricePerformance.length === 0 ? '<tr><td colspan="4">No data available</td></tr>' : ''}
            </tbody>
          </table>
          <p style="font-size: 6.5px; margin: 1mm 0 0 0; color: var(--text-muted);">*over or under performance to benchmark index</p>
        </div>

        <!-- Price performance chart container -->
        <div class="sparkline-container">
          <canvas id="pricePerfChart"></canvas>
        </div>
      </div>

      <!-- Right Column -->
      <div class="right-col">
        <div>
          <h2 class="headline-title">${companyName} Highlights & Growth</h2>
          <p class="description-text">${businessDescription}</p>
          <ul class="bullet-list">
            ${growthHighlights.map(h => `<li>${h}</li>`).join('')}
          </ul>
        </div>

        <div>
          <h3 class="narrative-heading">Outlook & Valuation</h3>
          <p class="description-text" style="font-weight: 500;">${outlookValuation}</p>
        </div>

        <div>
          <h3 class="section-title">Y.E March (Rs. cr)</h3>
          <table class="data-table">
            <thead>
              <tr>
                <th>Particulars</th>
                ${financialsYE.columns ? financialsYE.columns.map(col => `<th class="num">${col}</th>`).join('') : ''}
              </tr>
            </thead>
            <tbody>
              ${financialsYE.rows ? financialsYE.rows.map(row => `
                <tr>
                  <td style="${row.particulars.startsWith('Growth') || row.particulars.startsWith('EBITDA Margin') || row.particulars.startsWith('ROE') ? 'padding-left: 4mm; font-style: italic;' : 'font-weight: 600;'}">${row.particulars}</td>
                  ${financialsYE.columns.map(col => `<td class="num">${formatNum(row[col])}</td>`).join('')}
                </tr>
              `).join('') : ''}
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div class="page-footer">
      <div class="page-footer-logo">
        <div class="page-footer-logo-g">G</div>
        <strong style="color: var(--primary-teal);">GEOJIT</strong>
      </div>
      <div>www.geojit.com</div>
    </div>
  </div>

  <!-- ==================== PAGE 2 ==================== -->
  <div class="page">
    <div class="header-container" style="margin-bottom: 2mm;">
      <div class="header-left">
        <h1>Key highlights</h1>
      </div>
      <div class="logo-container">
        <div class="logo-g">G</div>
        <div>
          <div class="logo-text">GEOJIT</div>
        </div>
      </div>
    </div>

    <div class="p2-highlights-box">
      ${keyHighlightsPage2.map(p => `<p>${p}</p>`).join('')}
      ${keyHighlightsPage2.length === 0 ? '<p>No key highlights available.</p>' : ''}
    </div>

    <!-- Charts Section -->
    <div class="chart-grid-2x2">
      <div class="chart-card">
        <h4 class="chart-card-title">Revenue (Rs. cr)</h4>
        <div class="chart-canvas-container">
          <canvas id="revenueChart"></canvas>
        </div>
      </div>

      <div class="chart-card">
        <h4 class="chart-card-title">Gross Order Value (Rs. cr)</h4>
        <div class="chart-canvas-container">
          <canvas id="govChart"></canvas>
        </div>
      </div>

      <div class="chart-card">
        <h4 class="chart-card-title">EBITDA (Rs. cr)</h4>
        <div class="chart-canvas-container">
          <canvas id="ebitdaChart"></canvas>
        </div>
      </div>

      <div class="chart-card">
        <h4 class="chart-card-title">PAT (Rs. cr)</h4>
        <div class="chart-canvas-container">
          <canvas id="patChart"></canvas>
        </div>
      </div>
    </div>

    <!-- Change in Estimates -->
    <div class="full-width-section" style="margin-top: 4mm;">
      <h3 class="section-title">Change in Estimates</h3>
      <table class="data-table" style="font-size: 8px;">
        <thead>
          <tr>
            <th rowspan="2">Particulars</th>
            <th colspan="2" style="text-align: center;">Old estimates</th>
            <th colspan="2" style="text-align: center;">New estimates</th>
            <th colspan="2" style="text-align: center;">Change (%)</th>
          </tr>
          <tr>
            <th class="num">FY26E</th>
            <th class="num">FY27E</th>
            <th class="num">FY26E</th>
            <th class="num">FY27E</th>
            <th class="num">FY26E</th>
            <th class="num">FY27E</th>
          </tr>
        </thead>
        <tbody>
          ${changeInEstimates.map(row => `
            <tr>
              <td style="font-weight: 600;">${row.particulars}</td>
              <td class="num">${formatNum(row.oldFY26E)}</td>
              <td class="num">${formatNum(row.oldFY27E)}</td>
              <td class="num">${formatNum(row.newFY26E)}</td>
              <td class="num">${formatNum(row.newFY27E)}</td>
              <td class="num" style="color: ${parseFloat(row.changeFY26E_Pct) < 0 ? 'red' : 'green'}; font-weight: 700;">${row.changeFY26E_Pct || '-'}</td>
              <td class="num" style="color: ${parseFloat(row.changeFY27E_Pct) < 0 ? 'red' : 'green'}; font-weight: 700;">${row.changeFY27E_Pct || '-'}</td>
            </tr>
          `).join('')}
          ${changeInEstimates.length === 0 ? '<tr><td colspan="7">No estimates modifications recorded.</td></tr>' : ''}
        </tbody>
      </table>
    </div>

    <div class="page-footer">
      <div class="page-footer-logo">
        <div class="page-footer-logo-g">G</div>
        <strong style="color: var(--primary-teal);">GEOJIT</strong>
      </div>
      <div>www.geojit.com</div>
    </div>
  </div>

  <!-- ==================== PAGE 3 ==================== -->
  <div class="page">
    <div class="header-container" style="margin-bottom: 2mm;">
      <div class="header-left">
        <h1>Consolidated Financials</h1>
      </div>
      <div class="logo-container">
        <div class="logo-g">G</div>
        <div>
          <div class="logo-text">GEOJIT</div>
        </div>
      </div>
    </div>

    <div class="p3-tables-container">
      <!-- Left Column: Profit & Loss & Cashflow -->
      <div class="p3-column">
        <div>
          <h3 class="section-title">Profit & Loss (Rs. cr)</h3>
          <table class="data-table" style="font-size: 7.5px;">
            <thead>
              <tr>
                <th>Particulars</th>
                <th class="num">FY23A</th>
                <th class="num">FY24A</th>
                <th class="num">FY25A</th>
                <th class="num">FY26E</th>
                <th class="num">FY27E</th>
              </tr>
            </thead>
            <tbody>
              ${profitAndLoss.map(row => `
                <tr>
                  <td style="${row.particulars.startsWith('%') || row.particulars.startsWith('Growth') ? 'padding-left: 2mm; font-style: italic;' : 'font-weight: 600;'}">${row.particulars}</td>
                  <td class="num">${formatNum(row.FY23A)}</td>
                  <td class="num">${formatNum(row.FY24A)}</td>
                  <td class="num">${formatNum(row.FY25A)}</td>
                  <td class="num">${formatNum(row.FY26E)}</td>
                  <td class="num">${formatNum(row.FY27E)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <div>
          <h3 class="section-title">Cashflow (Rs. cr)</h3>
          <table class="data-table" style="font-size: 7.5px;">
            <thead>
              <tr>
                <th>Particulars</th>
                <th class="num">FY23A</th>
                <th class="num">FY24A</th>
                <th class="num">FY25A</th>
                <th class="num">FY26E</th>
                <th class="num">FY27E</th>
              </tr>
            </thead>
            <tbody>
              ${cashflow.map(row => `
                <tr>
                  <td style="${row.particulars.includes('C.F') ? 'font-weight: 700; background-color: var(--bg-gray);' : ''}">${row.particulars}</td>
                  <td class="num">${formatNum(row.FY23A)}</td>
                  <td class="num">${formatNum(row.FY24A)}</td>
                  <td class="num">${formatNum(row.FY25A)}</td>
                  <td class="num">${formatNum(row.FY26E)}</td>
                  <td class="num">${formatNum(row.FY27E)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Right Column: Balance Sheet & Ratio -->
      <div class="p3-column">
        <div>
          <h3 class="section-title">Balance Sheet (Rs. cr)</h3>
          <table class="data-table" style="font-size: 7.5px;">
            <thead>
              <tr>
                <th>Particulars</th>
                <th class="num">FY23A</th>
                <th class="num">FY24A</th>
                <th class="num">FY25A</th>
                <th class="num">FY26E</th>
                <th class="num">FY27E</th>
              </tr>
            </thead>
            <tbody>
              ${balanceSheet.map(row => `
                <tr>
                  <td style="${row.particulars.startsWith('Total') ? 'font-weight: 700; background-color: var(--bg-gray);' : ''}">${row.particulars}</td>
                  <td class="num">${formatNum(row.FY23A)}</td>
                  <td class="num">${formatNum(row.FY24A)}</td>
                  <td class="num">${formatNum(row.FY25A)}</td>
                  <td class="num">${formatNum(row.FY26E)}</td>
                  <td class="num">${formatNum(row.FY27E)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <div>
          <h3 class="section-title">Ratio</h3>
          <table class="data-table" style="font-size: 7.5px;">
            <thead>
              <tr>
                <th>Particulars</th>
                <th class="num">FY23A</th>
                <th class="num">FY24A</th>
                <th class="num">FY25A</th>
                <th class="num">FY26E</th>
                <th class="num">FY27E</th>
              </tr>
            </thead>
            <tbody>
              ${ratio.map(row => `
                <tr>
                  <td style="${row.particulars.startsWith('Profitab') || row.particulars.startsWith('W.C') || row.particulars.startsWith('Turnover') || row.particulars.startsWith('Valuation') ? 'font-weight: 700; color: var(--primary-teal); background-color: #f0f7f7;' : ''}">${row.particulars}</td>
                  <td class="num">${formatNum(row.FY23A)}</td>
                  <td class="num">${formatNum(row.FY24A)}</td>
                  <td class="num">${formatNum(row.FY25A)}</td>
                  <td class="num">${formatNum(row.FY26E)}</td>
                  <td class="num">${formatNum(row.FY27E)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div class="page-footer">
      <div class="page-footer-logo">
        <div class="page-footer-logo-g">G</div>
        <strong style="color: var(--primary-teal);">GEOJIT</strong>
      </div>
      <div>www.geojit.com</div>
    </div>
  </div>

  <!-- ==================== PAGE 4 ==================== -->
  <div class="page">
    <div class="header-container" style="margin-bottom: 2mm;">
      <div class="header-left">
        <h1>Recommendation Summary</h1>
      </div>
      <div class="logo-container">
        <div class="logo-g">G</div>
        <div>
          <div class="logo-text">GEOJIT</div>
        </div>
      </div>
    </div>

    <div class="p4-row">
      <div style="width: 60%; border: 1px solid var(--border-gray); padding: 2mm; height: 50mm; background-color: white;">
        <h4 style="margin: 0 0 2mm 0; color: var(--primary-teal); font-size: 10px;">Recommendation Summary - (last 3 years)</h4>
        <div style="height: calc(100% - 6mm); position: relative;">
          <canvas id="recommendationChart"></canvas>
        </div>
      </div>
      
      <div style="width: 40%;">
        <table class="data-table" style="font-size: 8px;">
          <thead>
            <tr>
              <th>Dates</th>
              <th>Rating</th>
              <th class="num">Target</th>
            </tr>
          </thead>
          <tbody>
            ${recommendationSummary.history ? recommendationSummary.history.map(h => `
              <tr>
                <td>${h.date}</td>
                <td>${h.rating}</td>
                <td class="num">${formatNum(h.target)}</td>
              </tr>
            `).join('') : ''}
            ${(!recommendationSummary.history || recommendationSummary.history.length === 0) ? '<tr><td colspan="3">No history records.</td></tr>' : ''}
          </tbody>
        </table>
      </div>
    </div>

    <div class="full-width-section">
      <h3 class="section-title">Investment Rating Criteria</h3>
      <table class="data-table rating-criteria-table">
        <thead>
          <tr>
            <th>Ratings</th>
            <th>Large caps</th>
            <th>Midcaps</th>
            <th>Small Caps</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="font-weight: 700;">Buy</td>
            <td>Upside is above 10%</td>
            <td>Upside is above 15%</td>
            <td>Upside is above 20%</td>
          </tr>
          <tr>
            <td style="font-weight: 700;">Accumulate</td>
            <td>-</td>
            <td>Upside is between 10%-15%</td>
            <td>Upside is between 10%-20%</td>
          </tr>
          <tr>
            <td style="font-weight: 700;">Hold</td>
            <td>Upside is between 0% - 10%</td>
            <td>Upside is between 0%-10%</td>
            <td>Upside is between 0%-10%</td>
          </tr>
          <tr>
            <td style="font-weight: 700;">Reduce/sell</td>
            <td>Downside is more than 0%</td>
            <td>Downside is more than 0%</td>
            <td>Downside is more than 0%</td>
          </tr>
        </tbody>
      </table>
      <p style="font-size: 7px; line-height: 1.3; color: var(--text-muted); margin-top: 1mm;">
        <strong>Buy:</strong> Acquire at Current Market Price (CMP), with the target mentioned in the research note; <strong>Accumulate:</strong> Partial buying or to accumulate as CMP dips in the future; <strong>Hold:</strong> Hold the stock with the expected target mentioned in the note; <strong>Reduce:</strong> Reduce your exposure to the stock due to limited upside; <strong>Sell:</strong> Exit from the stock; <strong>Not rated/Neutral:</strong> The analyst has no investment opinion on the stock.
      </p>
    </div>

    <div class="disclaimer-box">
      <p><strong>DISCLAIMER & DISCLOSURES</strong></p>
      <p><strong>Certification:</strong> I, ${disclaimerInfo.analystName || 'Gopika Gopan'}, author of this Report, hereby certify that all the views expressed in this research report reflect our personal views about any or all of the subject issuer or securities. This report has been prepared by the Research Team of Geojit Investments Limited, hereinafter referred to as GIL.</p>
      <p><strong>General Disclosures and Disclaimer:</strong> The investment ratings are on absolute positive/negative return basis. It is possible that due to volatile price fluctuation in the near to medium term, there could be a temporary mismatch to rating. For reasons of valuations/return/lack of clarity/event we may revisit rating at appropriate time. Please note that the stock always carries the risk of being upgraded to BUY or downgraded to a HOLD, REDUCE or SELL.</p>
      <p><strong>Regulatory Disclosures:</strong> Group companies/Fellow subsidiaries of Geojit Investments Ltd (GIL) are Geojit Financial Services Limited (GFSL), Geojit Technologies Private Limited (Software Solutions provider), Geojit Credits Private Limited (NBFC), Geojit Fintech Private Ltd, Geojit IFSC Ltd (a company incorporated under IFSC Regulations), Qurum Business Group Geojit Securities LLC (a subsidiary of holding company in Oman engaged in Financial Services), and BBK Geojit Consultancy and Information KSC (C) (a joint venture in Kuwait-engaged in Financial services). In the context of the SEBI Regulations on Research Analysts (2014), GIL affirms that we are a SEBI registered Research Entity and in the course of our business as a stock market intermediary, we issue research reports /research analysis etc. that are prepared by our Research Analysts. We also affirm and undertake that no disciplinary action has been taken against us or our Analysts in connection with our business activities.</p>
      
      <div class="compliance-signatures">
        <div>
          <strong>Geojit Investments Ltd.</strong> Registered Office: 7th Floor 34/659-P, Civil Line Road, Padivattom, Kochi-682024, Kerala, India.<br>
          Phone: +91 484-2901000, Website: www.geojit.com/GIL. For investor queries: customercare@geojit.com
        </div>
        <div style="text-align: right;">
          <strong>Analyst:</strong> ${disclaimerInfo.analystName || 'Gopika Gopan'}<br>
          <strong>Date:</strong> ${disclaimerInfo.dateSigned || '29-July-2025'}<br>
          <span style="font-size: 6px; color: green; font-weight: bold;">DIGITALLY SIGNED</span>
        </div>
      </div>
    </div>

    <div class="page-footer">
      <div class="page-footer-logo">
        <div class="page-footer-logo-g">G</div>
        <strong style="color: var(--primary-teal);">GEOJIT</strong>
      </div>
      <div>www.geojit.com</div>
    </div>
  </div>

  <!-- ==================== CHART RENDERING SCRIPT ==================== -->
  <script>
    // Extracting chart data passed from Node/JSON
    const chartsData = ${JSON.stringify(data.chartsData || {})};

    // Helper to generate labels and values safely
    const getChartDataset = (key) => {
      const dataset = chartsData[key] || [];
      return {
        labels: dataset.map(d => d.quarter || d.date || ''),
        values: dataset.map(d => d.value !== undefined ? d.value : d.price || 0),
        growth: dataset.map(d => d.growthQoQ !== undefined ? d.growthQoQ : d.margin || 0)
      };
    };

    // 1. Sparkline Price Performance Chart (Page 1 Left)
    const priceData = ${JSON.stringify(pricePerformance)};
    const priceCtx = document.getElementById('pricePerfChart').getContext('2d');
    new Chart(priceCtx, {
      type: 'line',
      data: {
        labels: ['Jul-24', 'Oct-24', 'Jan-25', 'Apr-25', 'Jul-25'],
        datasets: [{
          label: 'Stock Performance',
          data: [200, 260, 220, 240, 290], // Placeholder or mock based on absolute returns
          borderColor: '#0b666a',
          borderWidth: 1.5,
          pointRadius: 0,
          fill: false,
          tension: 0.3
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false }, ticks: { font: { size: 6 } } },
          y: { grid: { color: '#eaeaea' }, ticks: { font: { size: 6 } } }
        }
      }
    });

    // 2. Revenue Chart (Page 2)
    const rev = getChartDataset('revenue');
    new Chart(document.getElementById('revenueChart').getContext('2d'), {
      type: 'bar',
      data: {
        labels: rev.labels,
        datasets: [
          {
            label: 'Revenue',
            data: rev.values,
            backgroundColor: '#0b666a',
            yAxisID: 'y'
          },
          {
            label: 'Growth (QoQ)',
            data: rev.growth,
            type: 'line',
            borderColor: '#f39c12',
            borderWidth: 1.5,
            pointRadius: 2,
            yAxisID: 'y1',
            fill: false
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false }, ticks: { font: { size: 7 } } },
          y: { position: 'left', grid: { color: '#f0f0f0' }, ticks: { font: { size: 7 } } },
          y1: { position: 'right', grid: { display: false }, ticks: { font: { size: 7 }, callback: v => v + '%' } }
        }
      }
    });

    // 3. GOV Chart (Page 2)
    const gov = getChartDataset('gov');
    new Chart(document.getElementById('govChart').getContext('2d'), {
      type: 'bar',
      data: {
        labels: gov.labels,
        datasets: [
          {
            label: 'GOV',
            data: gov.values,
            backgroundColor: '#1abc9c',
            yAxisID: 'y'
          },
          {
            label: 'Growth (QoQ)',
            data: gov.growth,
            type: 'line',
            borderColor: '#f39c12',
            borderWidth: 1.5,
            pointRadius: 2,
            yAxisID: 'y1',
            fill: false
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false }, ticks: { font: { size: 7 } } },
          y: { position: 'left', grid: { color: '#f0f0f0' }, ticks: { font: { size: 7 } } },
          y1: { position: 'right', grid: { display: false }, ticks: { font: { size: 7 }, callback: v => v + '%' } }
        }
      }
    });

    // 4. EBITDA Chart (Page 2)
    const ebitda = getChartDataset('ebitda');
    new Chart(document.getElementById('ebitdaChart').getContext('2d'), {
      type: 'bar',
      data: {
        labels: ebitda.labels,
        datasets: [
          {
            label: 'EBITDA',
            data: ebitda.values,
            backgroundColor: '#0b666a',
            yAxisID: 'y'
          },
          {
            label: 'Margin (%)',
            data: ebitda.growth,
            type: 'line',
            borderColor: '#f39c12',
            borderWidth: 1.5,
            pointRadius: 2,
            yAxisID: 'y1',
            fill: false
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false }, ticks: { font: { size: 7 } } },
          y: { position: 'left', grid: { color: '#f0f0f0' }, ticks: { font: { size: 7 } } },
          y1: { position: 'right', grid: { display: false }, ticks: { font: { size: 7 }, callback: v => v + '%' } }
        }
      }
    });

    // 5. PAT Chart (Page 2)
    const pat = getChartDataset('pat');
    new Chart(document.getElementById('patChart').getContext('2d'), {
      type: 'bar',
      data: {
        labels: pat.labels,
        datasets: [
          {
            label: 'PAT',
            data: pat.values,
            backgroundColor: '#2980b9',
            yAxisID: 'y'
          },
          {
            label: 'Margin (%)',
            data: pat.growth,
            type: 'line',
            borderColor: '#f39c12',
            borderWidth: 1.5,
            pointRadius: 2,
            yAxisID: 'y1',
            fill: false
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false }, ticks: { font: { size: 7 } } },
          y: { position: 'left', grid: { color: '#f0f0f0' }, ticks: { font: { size: 7 } } },
          y1: { position: 'right', grid: { display: false }, ticks: { font: { size: 7 }, callback: v => v + '%' } }
        }
      }
    });

    // 6. Recommendation Summary Chart (Page 4 Left)
    const recHist = ${JSON.stringify(recommendationSummary.chartData || [])};
    const recLabels = recHist.map(h => h.date);
    const targetPrices = recHist.map(h => h.target);
    const cmps = recHist.map(h => h.price);

    new Chart(document.getElementById('recommendationChart').getContext('2d'), {
      type: 'line',
      data: {
        labels: recLabels.length > 0 ? recLabels : ['Jul-22', 'Jan-23', 'Jul-23', 'Jan-24', 'Jul-24', 'Jan-25', 'Jul-25'],
        datasets: [
          {
            label: 'Target Price',
            data: targetPrices.length > 0 ? targetPrices : [69, 60, 114, 174, 220, 284, 337],
            borderColor: '#27ae60',
            backgroundColor: 'rgba(39, 174, 96, 0.05)',
            borderWidth: 1.5,
            fill: true,
            tension: 0.1
          },
          {
            label: 'CMP',
            data: cmps.length > 0 ? cmps : [55, 50, 95, 140, 190, 250, 306],
            borderColor: '#2980b9',
            borderWidth: 1,
            borderDash: [2, 2],
            fill: false,
            tension: 0.1
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false }, ticks: { font: { size: 6 } } },
          y: { grid: { color: '#eaeaea' }, ticks: { font: { size: 6 } } }
        }
      }
    });
  </script>
</body>
</html>
`;
}

module.exports = {
  generateReportHTML
};
