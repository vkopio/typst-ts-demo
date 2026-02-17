import { useState, useEffect, useRef } from 'react';
import { $typst } from '@myriaddreamin/typst.ts';
import '@myriaddreamin/typst-ts-web-compiler';
import '@myriaddreamin/typst-ts-renderer';
import InvoiceForm from './InvoiceForm';
import './App.css';

type Page = 'editor' | 'invoice';

const DEFAULT_CONTENT = `#let accent-color = rgb("#2563eb")
#let light-gray = rgb("#f3f4f6")

#set page(margin: (top: 2cm, bottom: 1.5cm, left: 2cm, right: 2cm))
#set text(size: 10pt)
#set par(justify: true)

// Header
#grid(
  columns: (1fr, 1fr),
  align(left)[
    #text(size: 24pt, weight: "bold", accent-color)[ACME Corp.]
    #linebreak()
    123 Business Street #linebreak()
    Suite 100 #linebreak()
    San Francisco, CA 94102
  ],
  align(right)[
    #text(size: 36pt, weight: "bold", light-gray)[INVOICE]
  ]
)

#v(1cm)

// Invoice details
#grid(
  columns: (1fr, 1fr),
  [
    *Bill To:*\\
    #strong("Tech Innovations Inc.")\\
    456 Developer Lane\\
    Mountain View, CA 94043\\
    \\
    Contact: John Smith
  ],
  align(right)[
    *Invoice Number:* #text(accent-color)[INV-2026-0042]\\
    *Date:* February 17, 2026\\
    *Due Date:* March 17, 2026\\
    *Terms:* Net 30
  ]
)

#v(1cm)
#line(length: 100%, stroke: light-gray)

// Line items table
#text(size: 12pt, weight: "bold")[Items]

#table(
  columns: (1fr, 1fr, 1fr, 1fr),
  align: (col, row) => (left, right, right, right).at(col),
  table.header(
    [*Description*], [*Qty*], [*Unit Price*], [*Amount*]
  ),
  table.hline(stroke: accent-color, y: 0),
  table.hline(stroke: light-gray, y: 1),
  [Website Development], [1], [3,500.00], [3,500.00],
  [UI/UX Design], [1], [2,000.00], [2,000.00],
  [API Integration], [40], [150.00], [6,000.00],
  [Technical Documentation], [20], [100.00], [2,000.00],
)

#v(1cm)

// Totals
#grid(
  columns: (2fr, 1fr),
  align(right)[
    *Subtotal:* #h(1cm) 13,500.00\\
    #text(size: 9pt)[Sales Tax (8.5%):] #h(1cm) 1,147.50\\
    #line(length: 80%, stroke: light-gray)\\
    *Total Due:* #h(1cm) #text(size: 14pt, accent-color)[14,647.50 USD]
  ],
  []
)

#v(2cm)

// Payment terms
#box(fill: light-gray, inset: 12pt)[
  #text(size: 9pt, weight: "bold")[Payment Terms]
  #linebreak()
  Payment is due within 30 days. Please make checks payable to ACME Corp or wire to:
  #linebreak()
  Bank: First National Bank #linebreak()
  Account: 1234567890 #linebreak()
  Routing: 021000021
]

#v(1cm)

#text(size: 9pt, gray)[
  Thank you for your business!
]
`;

function App() {
  const [content, setContent] = useState(DEFAULT_CONTENT);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCompiling, setIsCompiling] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<Page>('invoice');
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const initializedRef = useRef(false);

  useEffect(() => {
    const initTypst = async () => {
      if (initializedRef.current) return;
      initializedRef.current = true;
      
      try {
        $typst.setCompilerInitOptions({
          getModule: () => new URL('@myriaddreamin/typst-ts-web-compiler/pkg/typst_ts_web_compiler_bg.wasm', import.meta.url).href,
        });
        $typst.setRendererInitOptions({
          getModule: () => new URL('@myriaddreamin/typst-ts-renderer/pkg/typst_ts_renderer_bg.wasm', import.meta.url).href,
        });
        
        await $typst.pdf({ mainContent: '' });
        
        setIsLoading(false);
      } catch (e) {
        console.error('Failed to initialize Typst:', e);
        setError(`Failed to initialize: ${e}`);
        setIsLoading(false);
      }
    };
    
    initTypst();
  }, []);

  const compileToPdf = async (typstContent: string) => {
    setIsCompiling(true);
    setError(null);

    try {
      const pdf = await $typst.pdf({
        mainContent: typstContent,
      });

      if (pdf && pdf.length > 0) {
        const pdfCopy = new Uint8Array(pdf);
        const blob = new Blob([pdfCopy], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        
        if (pdfUrl) {
          URL.revokeObjectURL(pdfUrl);
        }
        setPdfUrl(url);

        if (iframeRef.current) {
          iframeRef.current.src = url;
        }
      } else {
        setError('No PDF output returned');
      }
    } catch (e) {
      console.error('Compilation error:', e);
      setError(`Compilation error: ${e}`);
    } finally {
      setIsCompiling(false);
    }
  };

  const handleCompile = () => {
    compileToPdf(content);
  };

  const handleInvoiceGenerate = (typstContent: string) => {
    setContent(typstContent);
    compileToPdf(typstContent);
  };

  const handleDownload = () => {
    if (pdfUrl) {
      const link = document.createElement('a');
      link.href = pdfUrl;
      link.download = 'document.pdf';
      link.click();
    }
  };

  if (isLoading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading Typst compiler...</p>
      </div>
    );
  }

  return (
    <div className="app">
      <header>
        <div className="nav">
          <button 
            className={`nav-btn ${currentPage === 'invoice' ? 'active' : ''}`}
            onClick={() => setCurrentPage('invoice')}
          >
            Invoice Generator
          </button>
          <button 
            className={`nav-btn ${currentPage === 'editor' ? 'active' : ''}`}
            onClick={() => setCurrentPage('editor')}
          >
            Code Editor
          </button>
        </div>
      </header>

      <main>
        {currentPage === 'invoice' ? (
          <>
            <div className="editor-panel">
              <InvoiceForm onGenerate={handleInvoiceGenerate} />
            </div>
            <div className="preview-panel">
              <div className="panel-header">
                <h2>PDF Preview</h2>
                {pdfUrl && (
                  <button className="download-btn" onClick={handleDownload}>
                    Download PDF
                  </button>
                )}
              </div>
              <div className="preview-container">
                {error ? (
                  <div className="error">{error}</div>
                ) : pdfUrl ? (
                  <iframe
                    ref={iframeRef}
                    className="pdf-preview"
                    title="PDF Preview"
                  />
                ) : (
                  <div className="loading-small">Fill the form and click Generate</div>
                )}
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="editor-panel">
              <div className="panel-header">
                <h2>Editor</h2>
                <button 
                  className="compile-btn" 
                  onClick={handleCompile}
                  disabled={isCompiling}
                >
                  {isCompiling ? 'Compiling...' : 'Compile to PDF'}
                </button>
              </div>
              <textarea
                className="editor"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                spellCheck={false}
                placeholder="Enter your Typst code here..."
              />
            </div>

            <div className="preview-panel">
              <div className="panel-header">
                <h2>PDF Preview</h2>
                {pdfUrl && (
                  <button className="download-btn" onClick={handleDownload}>
                    Download PDF
                  </button>
                )}
              </div>
              <div className="preview-container">
                {error ? (
                  <div className="error">{error}</div>
                ) : pdfUrl ? (
                  <iframe
                    ref={iframeRef}
                    className="pdf-preview"
                    title="PDF Preview"
                  />
                ) : (
                  <div className="loading-small">Waiting for compilation...</div>
                )}
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default App;
