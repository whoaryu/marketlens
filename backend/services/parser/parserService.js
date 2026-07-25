const fs = require('fs');
const path = require('path');
const pdfParse = require('pdf-parse');
const Papa = require('papaparse');

/**
 * Parses a PDF file buffer and extracts text.
 * @param {string} filePath 
 * @returns {Promise<string>}
 */
async function parsePDF(filePath) {
  try {
    const dataBuffer = fs.readFileSync(filePath);
    const data = await pdfParse(dataBuffer);
    return data.text;
  } catch (error) {
    throw new Error(`Failed to parse PDF: ${error.message}`);
  }
}

/**
 * Parses a CSV file and converts it to a structured text representation.
 * @param {string} filePath 
 * @returns {Promise<string>}
 */
async function parseCSV(filePath) {
  try {
    const csvData = fs.readFileSync(filePath, 'utf8');
    const parsed = Papa.parse(csvData, {
      header: true,
      skipEmptyLines: true
    });

    if (parsed.errors && parsed.errors.length > 0) {
      console.warn('CSV parsing errors encountered:', parsed.errors);
    }

    // Convert CSV rows into a readable text table or JSON string for the LLM
    return JSON.stringify(parsed.data, null, 2);
  } catch (error) {
    throw new Error(`Failed to parse CSV: ${error.message}`);
  }
}

/**
 * Parses a plain text file.
 * @param {string} filePath 
 * @returns {Promise<string>}
 */
async function parseTXT(filePath) {
  try {
    return fs.readFileSync(filePath, 'utf8');
  } catch (error) {
    throw new Error(`Failed to parse TXT: ${error.message}`);
  }
}

/**
 * Main parse entry point. Routes file to corresponding parser based on extension.
 * @param {string} filePath 
 * @returns {Promise<string>}
 */
async function parseDocument(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  
  if (!fs.existsSync(filePath)) {
    throw new Error(`File does not exist: ${filePath}`);
  }

  switch (ext) {
    case '.pdf':
      return await parsePDF(filePath);
    case '.csv':
      return await parseCSV(filePath);
    case '.txt':
      return await parseTXT(filePath);
    default:
      throw new Error(`Unsupported file extension: ${ext}`);
  }
}

module.exports = {
  parseDocument,
  parsePDF,
  parseCSV,
  parseTXT
};
