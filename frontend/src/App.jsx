import React, { useState, useRef } from 'react';
import { Upload, FileText, Download, CheckCircle, AlertCircle, RefreshCw, Loader2 } from 'lucide-react';

function App() {
  const [companyName, setCompanyName] = useState('');
  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [status, setStatus] = useState('idle'); // idle | processing | success | error
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [pdfBlobUrl, setPdfBlobUrl] = useState(null);
  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const validateAndSetFile = (selectedFile) => {
    const allowedExtensions = ['.pdf', '.csv', '.txt'];
    const ext = selectedFile.name.substring(selectedFile.name.lastIndexOf('.')).toLowerCase();
    
    if (!allowedExtensions.includes(ext)) {
      setErrorMessage('Invalid file type. Only PDF, CSV, and TXT are supported.');
      setStatus('error');
      return;
    }

    setFile(selectedFile);
    if (status === 'error') {
      setStatus('idle');
      setErrorMessage('');
    }
  };

  const handleRemoveFile = () => {
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!companyName.trim()) {
      setErrorMessage('Please enter a company name.');
      setStatus('error');
      return;
    }
    if (!file) {
      setErrorMessage('Please upload a financial document.');
      setStatus('error');
      return;
    }

    setStatus('processing');
    setErrorMessage('');
    
    // Simulate steps in processing status
    const statusSteps = [
      'Reading uploaded file...',
      'Extracting financials using Gemini LLM...',
      'Plotting quarterly charts...',
      'Generating PDF layout via Puppeteer...'
    ];

    let currentStep = 0;
    setStatusMessage(statusSteps[0]);
    
    const interval = setInterval(() => {
      if (currentStep < statusSteps.length - 1) {
        currentStep++;
        setStatusMessage(statusSteps[currentStep]);
      }
    }, 4500);

    try {
      const formData = new FormData();
      formData.append('companyName', companyName);
      formData.append('file', file);

      // Connect to backend API
      const response = await fetch('http://localhost:5000/api/reports/generate', {
        method: 'POST',
        body: formData,
      });

      clearInterval(interval);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to generate report from backend.');
      }

      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      
      setPdfBlobUrl(blobUrl);
      setStatus('success');
    } catch (err) {
      clearInterval(interval);
      console.error(err);
      setErrorMessage(err.message || 'An unexpected error occurred during generation.');
      setStatus('error');
    }
  };

  const handleDownload = () => {
    if (!pdfBlobUrl) return;
    const link = document.createElement('a');
    link.href = pdfBlobUrl;
    const safeName = companyName.trim().replace(/\s+/g, '_').toLowerCase();
    link.setAttribute('download', `${safeName}_research_report.pdf`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleReset = () => {
    setCompanyName('');
    setFile(null);
    setStatus('idle');
    setErrorMessage('');
    if (pdfBlobUrl) {
      window.URL.revokeObjectURL(pdfBlobUrl);
      setPdfBlobUrl(null);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col justify-between font-sans">
      
      {/* Navbar */}
      <header className="border-b border-slate-800 bg-slate-950/50 backdrop-blur-md sticky top-0 z-10 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-teal-500 text-slate-950 font-bold px-3 py-1.5 rounded-lg text-lg flex items-center justify-center">
              B
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
                Bull AI <span className="text-xs bg-teal-500/20 text-teal-400 font-normal px-2 py-0.5 rounded-full border border-teal-500/30">v1.0</span>
              </h1>
              <p className="text-xs text-slate-400">Precision Equity Research Generator</p>
            </div>
          </div>
          <div className="text-xs text-slate-400">
            Current session active
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-4xl w-full mx-auto p-6 md:py-12 flex flex-col justify-center">
        
        {/* Intro */}
        <div className="text-center mb-8">
          <h2 className="text-3xl font-extrabold text-white sm:text-4xl">
            Generate Geojit-Style Reports In Seconds
          </h2>
          <p className="mt-3 text-lg text-slate-400 max-w-xl mx-auto">
            Upload any company's quarterly financial document (PDF, CSV, TXT) and let Gemini AI assemble a complete, print-ready PDF research report.
          </p>
        </div>

        {/* Dashboard/Card */}
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 md:p-8 shadow-2xl backdrop-blur-lg">
          
          {status === 'idle' && (
            <form onSubmit={handleSubmit} className="space-y-6">
              
              {/* Company Input */}
              <div className="space-y-2">
                <label htmlFor="company-name" className="block text-sm font-semibold text-slate-200">
                  Company Name
                </label>
                <input
                  id="company-name"
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g. Eternal Limited, JSW Energy"
                  className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-800 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 outline-none transition-all text-white placeholder-slate-500"
                  required
                />
              </div>

              {/* File Dropzone */}
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-slate-200">
                  Financial Context Document
                </label>
                
                {!file ? (
                  <div
                    onDragEnter={handleDrag}
                    onDragOver={handleDrag}
                    onDragLeave={handleDrag}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current.click()}
                    className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-3 ${
                      dragActive 
                        ? 'border-teal-500 bg-teal-500/5' 
                        : 'border-slate-800 bg-slate-900/50 hover:bg-slate-900 hover:border-slate-700'
                    }`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      onChange={handleFileChange}
                      accept=".pdf,.csv,.txt"
                      className="hidden"
                    />
                    <div className="p-3 bg-slate-850 rounded-lg text-teal-400 border border-slate-800">
                      <Upload className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-200">
                        Drag and drop your file here, or <span className="text-teal-400 hover:underline">browse</span>
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        Supports PDF, CSV, TXT (Max 15MB)
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between p-4 bg-slate-900 rounded-xl border border-slate-800">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="p-2 bg-teal-500/10 text-teal-400 rounded-lg border border-teal-500/20">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-200 truncate">
                          {file.name}
                        </p>
                        <p className="text-xs text-slate-500">
                          {(file.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleRemoveFile}
                      className="text-xs text-rose-400 hover:text-rose-300 font-medium px-3 py-1.5 rounded-lg hover:bg-rose-500/10 transition-colors"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={!companyName.trim() || !file}
                className="w-full bg-teal-500 hover:bg-teal-400 disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed text-slate-950 font-bold py-3.5 px-4 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 hover:scale-[1.01]"
              >
                Generate Report
              </button>

            </form>
          )}

          {status === 'processing' && (
            <div className="flex flex-col items-center justify-center py-12 space-y-6">
              <div className="relative">
                <div className="w-16 h-16 border-4 border-slate-800 border-t-teal-500 rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center text-teal-400">
                  <Loader2 className="w-6 h-6 animate-pulse" />
                </div>
              </div>
              <div className="text-center space-y-2">
                <h3 className="text-lg font-bold text-white">Generating Research Report</h3>
                <p className="text-sm text-teal-400 animate-pulse">{statusMessage}</p>
                <p className="text-xs text-slate-500 max-w-xs">
                  This can take up to 20-30 seconds depending on the context length. Please do not close this window.
                </p>
              </div>
            </div>
          )}

          {status === 'success' && (
            <div className="flex flex-col items-center justify-center py-8 space-y-6 text-center">
              <div className="p-4 bg-teal-500/10 text-teal-400 rounded-full border border-teal-500/20">
                <CheckCircle className="w-12 h-12" />
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-extrabold text-white">Report Generated Successfully!</h3>
                <p className="text-slate-400 text-sm max-w-md">
                  Your 4-page Geojit-style equity research report for <strong>{companyName}</strong> is fully compiled with tables, highlights, and canvas-rendered trend charts.
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-3 w-full max-w-md pt-2">
                <button
                  onClick={handleDownload}
                  className="flex-1 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold py-3.5 px-4 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 hover:scale-[1.01]"
                >
                  <Download className="w-5 h-5" /> Download Report
                </button>
                <button
                  onClick={handleReset}
                  className="flex-1 bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-200 font-bold py-3.5 px-4 rounded-xl transition-all flex items-center justify-center gap-2"
                >
                  <RefreshCw className="w-4 h-4" /> Start Over
                </button>
              </div>
            </div>
          )}

          {status === 'error' && (
            <div className="space-y-6">
              <div className="flex items-start gap-4 p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl">
                <div className="p-2 bg-rose-500/20 text-rose-400 rounded-lg">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-bold text-white text-sm">Failed to generate report</h4>
                  <p className="text-slate-400 text-xs leading-relaxed">{errorMessage}</p>
                </div>
              </div>

              <button
                onClick={status === 'error' && file ? () => setStatus('idle') : handleReset}
                className="w-full bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-200 font-bold py-3.5 px-4 rounded-xl transition-all"
              >
                Try Again
              </button>
            </div>
          )}

        </div>

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950/30 px-6 py-6 text-center text-xs text-slate-500">
        <div className="max-w-6xl mx-auto space-y-1">
          <p>© 2026 Bull AI Systems. All rights reserved.</p>
          <p>Created for the Software Engineer Assessment.</p>
        </div>
      </footer>

    </div>
  );
}

export default App;
