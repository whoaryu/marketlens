const fs = require('fs');
const path = require('path');
const { parseDocument } = require('../services/parser/parserService');
const { extractFinancialData } = require('../services/llm/llmService');
const { generateReportHTML } = require('../templates/reportTemplate');
const { generatePDF } = require('../services/pdf/pdfService');

exports.generateReport = async (req, res, next) => {
  let uploadedFilePath = null;
  try {
    const { companyName } = req.body;
    const file = req.file;

    if (!companyName) {
      return res.status(400).json({ success: false, message: 'Company name is required.' });
    }

    if (!file) {
      return res.status(400).json({ success: false, message: 'Financial context document is required.' });
    }

    uploadedFilePath = file.path;
    console.log(`[REPORT GEN] Starting report generation for ${companyName}`);
    console.log(`[REPORT GEN] Uploaded file: ${file.originalname} at ${uploadedFilePath}`);

    // Step 1: Parse Document
    console.log(`[REPORT GEN] Step 1: Parsing document...`);
    const documentText = await parseDocument(uploadedFilePath);
    console.log(`[REPORT GEN] Parsing complete. Length of text extracted: ${documentText.length} characters.`);

    // Step 2: Gemini JSON Extraction
    console.log(`[REPORT GEN] Step 2: Extracting financial JSON from LLM...`);
    const extractedData = await extractFinancialData(documentText, companyName);
    extractedData.companyName = companyName;
    console.log(`[REPORT GEN] Extraction complete.`);

    // Step 3: Compile HTML template
    console.log(`[REPORT GEN] Step 3: Compiling HTML template...`);
    const htmlContent = generateReportHTML(extractedData);

    // Step 4: Render to PDF using Puppeteer
    console.log(`[REPORT GEN] Step 4: Rendering PDF via Puppeteer...`);
    const pdfBuffer = await generatePDF(htmlContent);
    console.log(`[REPORT GEN] PDF generation successful!`);

    // Clean up uploaded file asynchronously
    fs.unlink(uploadedFilePath, (err) => {
      if (err) console.error(`[REPORT GEN] Error deleting file ${uploadedFilePath}:`, err);
    });
    uploadedFilePath = null;

    // Send PDF as download attachment
    const safeFilename = companyName.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${safeFilename}_research_report.pdf"`);
    res.send(pdfBuffer);

  } catch (error) {
    console.error('[REPORT GEN] Error generated:', error);
    
    // Cleanup file in case of error
    if (uploadedFilePath && fs.existsSync(uploadedFilePath)) {
      fs.unlink(uploadedFilePath, (err) => {
        if (err) console.error(`[REPORT GEN] Error cleaning up file:`, err);
      });
    }

    next(error);
  }
};
