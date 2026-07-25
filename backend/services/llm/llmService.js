const { GoogleGenAI, GoogleGenAIProvider } = require('@google/generative-ai');

// Since we are using standard @google/generative-ai package:
const { GoogleGenAI: GenAIClass } = require('@google/generative-ai');
// Wait, the npm package '@google/generative-ai' typically exports GoogleGenAI, or GoogleGenAI is imported like:
// const { GoogleGenAI } = require('@google/generative-ai');
// Or:
// const { GoogleGenerativeAI } = require('@google/generative-ai');
// Let's verify which one is correct. Standard since 2023 is:
// const { GoogleGenerativeAI } = require('@google/generative-ai');
// Let's double check by running a quick node command or checking the package.

// Let's write the service using GoogleGenerativeAI.
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function extractFinancialData(documentText, companyName) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY environment variable is not set. Please set it in your backend/.env file.');
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  
  // Using gemini-2.5-flash which is active and supported.
  const model = genAI.getGenerativeModel({
    model: 'gemini-2.5-flash',
    generationConfig: {
      responseMimeType: 'application/json',
    }
  });

  const prompt = `
You are an expert equity research analyst. Your task is to analyze the provided financial context document text for the company "${companyName}" and extract structured data to populate a 4-page Geojit-style equity research report.

If any field is missing or not mentioned in the source document, you must return null or an empty array/object for that field. Do not make up data, but if standard calculations (like margins, percentages, growth rates) can be computed from the provided data, please compute them.

Format the output strictly as a JSON object matching this schema:

{
  "reportInfo": {
    "date": "Date of the report (e.g. 29th July, 2025)",
    "dataAsOf": "e.g. 29-July-2025, 16:23hrs",
    "recommendation": "BUY, HOLD, REDUCE, ACCUMULATE, or SELL",
    "targetPrice": number or null (e.g. 337),
    "cmp": number or null (e.g. 306),
    "returnPercentage": "e.g. +10%",
    "sector": "e.g. Internet & Catalogue Retail",
    "timeFrame": "e.g. 12 Months",
    "stockType": "Large Cap, Mid Cap, or Small Cap",
    "bloombergCode": "string or null",
    "sensex": "string or null",
    "nseCode": "string or null",
    "bseCode": "string or null"
  },
  "keyChanges": {
    "target": "UP, DOWN, or NO_CHANGE",
    "rating": "UP, DOWN, or NO_CHANGE",
    "earnings": "UP, DOWN, or NO_CHANGE"
  },
  "companyData": {
    "marketCapCr": number or null,
    "highLow52W": "e.g. 314 - 190 or null",
    "enterpriseValueCr": number or null,
    "outstandingSharesCr": number or null,
    "freeFloatPct": number or null,
    "dividendYieldPct": number or null,
    "avgVolume6mCr": number or null,
    "beta": number or null,
    "faceValue": number or null
  },
  "shareholding": [
    {
      "category": "Promoters, FII's, MFs/Institutions, Public, Others, Total, Promoter Pledge",
      "Q3FY25": "string or number or null",
      "Q4FY25": "string or number or null",
      "Q1FY26": "string or number or null"
    }
  ],
  "pricePerformance": [
    {
      "metric": "Absolute Return, Absolute Sensex, Relative Return",
      "m3": "string or null",
      "m6": "string or null",
      "y1": "string or null"
    }
  ],
  "businessDescription": "Short paragraph summarizing the company, what it does, and brands it operates.",
  "growthHighlights": [
    "Array of 4-6 bullet points summarizing the latest quarterly performance, segment growth, store count changes, margins, and key wins."
  ],
  "outlookValuation": "Detailed paragraphs summarizing the long-term outlook, core drivers, valuation multiple used, and rating recommendation rationale.",
  "quarterlyFinancialsConsolidated": {
    "columns": ["Q1FY26", "Q1FY25", "YoY_Growth_Pct", "Q4FY25", "QoQ_Growth_Pct"],
    "rows": [
      {
        "particulars": "Sales, EBITDA, Margin (%), EBIT, PBT, Rep. PAT, Adj PAT, Adj. EPS (Rs)",
        "Q1FY26": number or null,
        "Q1FY25": number or null,
        "YoY_Growth_Pct": "string or number or null",
        "Q4FY25": number or null,
        "QoQ_Growth_Pct": "string or number or null"
      }
    ]
  },
  "financialsYE": {
    "columns": ["FY25A", "FY26E", "FY27E"],
    "rows": [
      {
        "particulars": "Sales, Growth (%), EBITDA, EBITDA Margin (%), PAT Adjusted, Growth (%), Adjusted EPS, Growth (%), P/E, P/B, EV/EBITDA, ROE (%), D/E",
        "FY25A": number or null,
        "FY26E": number or null,
        "FY27E": number or null
      }
    ]
  },
  "keyHighlightsPage2": [
    "Array of 4-5 longer, detailed paragraphs summarizing key operational highlights, segment margins, and guidance."
  ],
  "chartsData": {
    "revenue": [
      { "quarter": "Q2FY24", "value": number, "growthQoQ": number }
    ],
    "gov": [
      { "quarter": "Q2FY24", "value": number, "growthQoQ": number }
    ],
    "ebitda": [
      { "quarter": "Q2FY24", "value": number, "margin": number }
    ],
    "pat": [
      { "quarter": "Q2FY24", "value": number, "margin": number }
    ]
  },
  "changeInEstimates": [
    {
      "particulars": "Revenue, EBITDA, Margins (%), Adj. PAT, EPS",
      "oldFY26E": number or null,
      "oldFY27E": number or null,
      "newFY26E": number or null,
      "newFY27E": number or null,
      "changeFY26E_Pct": "string or number or null",
      "changeFY27E_Pct": "string or number or null"
    }
  ],
  "consolidatedFinancials": {
    "profitAndLoss": [
      {
        "particulars": "Sales, % change, EBITDA, % change, Depreciation, EBIT, Interest, Other Income, PBT, % change, Tax, Tax Rate (%), Reported PAT, PAT att. to common shareholders, Adj.*, Adj. PAT, % change, No. of shares (cr), Adj EPS (Rs.), % change, DPS (Rs.)",
        "FY23A": number or null,
        "FY24A": number or null,
        "FY25A": number or null,
        "FY26E": number or null,
        "FY27E": number or null
      }
    ],
    "balanceSheet": [
      {
        "particulars": "Cash, Accts. Receivable, Inventories, Other Cur. Assets, Investments, Gross Fixed Assets, Net Fixed Assets, CWIP, Intangible Assets, Def. Tax -Net, Other Assets, Total Assets, Current Liabilities, Provisions, Debt Funds, Other Liabilities, Equity Capital, Res. & Surplus, Shareholder Funds, Minority Interest, Total Liabilities, BVPS",
        "FY23A": number or null,
        "FY24A": number or null,
        "FY25A": number or null,
        "FY26E": number or null,
        "FY27E": number or null
      }
    ],
    "cashflow": [
      {
        "particulars": "Net inc. + Depn., Non-cash adj., Other adjustments, Changes in W.C, C.F. Operation, Capital exp., Change in inv., Other invest.CF, C.F - Investment, Issue of equity, Issue/repay debt, Dividends paid, Other finance.CF, C.F - Finance, Chg. in cash, Closing Cash",
        "FY23A": number or null,
        "FY24A": number or null,
        "FY25A": number or null,
        "FY26E": number or null,
        "FY27E": number or null
      }
    ],
    "ratio": [
      {
        "particulars": "EBITDA margin (%), EBIT margin (%), Net profit mgn.(%), ROE (%), ROCE (%), Receivables (days), Inventory (days), Payables (days), Current ratio (x), Quick ratio (x), Gross asset T.O (x), Total asset T.O (x), Int. covge. ratio (x), Adj. debt/equity (x), EV/Sales (x), EV/EBITDA (x), P/E (x), P/BV (x)",
        "FY23A": number or null,
        "FY24A": number or null,
        "FY25A": number or null,
        "FY26E": number or null,
        "FY27E": number or null
      }
    ]
  },
  "recommendationSummary": {
    "chartData": [
      { "date": "11-Aug-22", "rating": "BUY", "target": 69, "price": number }
    ],
    "history": [
      { "date": "11-Aug-22", "rating": "BUY", "target": 69 }
    ]
  },
  "disclaimerInfo": {
    "analystName": "Gopika Gopan",
    "dateSigned": "29-July-2025"
  }
}

Context Document text:
---
${documentText}
---

Extract data for "${companyName}" and return only the JSON. Do not include markdown wraps or anything except the JSON payload.
`;

  const result = await model.generateContent(prompt);
  const responseText = result.response.text();
  
  try {
    // Try to parse direct JSON
    return JSON.parse(responseText.trim());
  } catch (error) {
    // Handle cases where the model might still return markdown fences
    const cleanText = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(cleanText);
  }
}

module.exports = {
  extractFinancialData
};
