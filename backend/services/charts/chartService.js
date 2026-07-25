/**
 * Chart Service
 * 
 * Note: Instead of running heavy native binaries like node-canvas or node-gyp on the backend
 * which frequently fail to compile on target systems (especially Windows), chart generation is 
 * delegated to the Puppeteer rendering engine.
 * 
 * Charts are configured using the standard Chart.js library loaded inside the HTML template
 * (see backend/templates/reportTemplate.js).
 * Puppeteer renders the Canvas charts in high-resolution before printing the document to PDF.
 */

module.exports = {
  strategy: 'client-side-puppeteer'
};
