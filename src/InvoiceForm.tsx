import { useState } from 'react';
import './InvoiceForm.css';

interface LineItem {
  id: number;
  description: string;
  quantity: number;
  unitPrice: number;
}

interface InvoiceData {
  companyName: string;
  companyAddress: string;
  companyCity: string;
  billToName: string;
  billToAddress: string;
  billToCity: string;
  contactName: string;
  invoiceNumber: string;
  date: string;
  dueDate: string;
  terms: string;
  lineItems: LineItem[];
}

const DEFAULT_INVOICE: InvoiceData = {
  companyName: 'ACME Corp.',
  companyAddress: '123 Business Street, Suite 100',
  companyCity: 'San Francisco, CA 94102',
  billToName: 'Tech Innovations Inc.',
  billToAddress: '456 Developer Lane',
  billToCity: 'Mountain View, CA 94043',
  contactName: 'John Smith',
  invoiceNumber: 'INV-2026-0042',
  date: '2026-02-17',
  dueDate: '2026-03-17',
  terms: 'Net 30',
  lineItems: [
    { id: 1, description: 'Website Development', quantity: 1, unitPrice: 3500 },
    { id: 2, description: 'UI/UX Design', quantity: 1, unitPrice: 2000 },
    { id: 3, description: 'API Integration', quantity: 40, unitPrice: 150 },
    { id: 4, description: 'Technical Documentation', quantity: 20, unitPrice: 100 },
  ],
};

function generateTypstInvoice(data: InvoiceData): string {
  const subtotal = data.lineItems.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  const tax = subtotal * 0.085;
  const total = subtotal + tax;

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  };

  const formatCurrency = (amount: number) => {
    return amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const lineItemsTypst = data.lineItems
    .map(item => {
      const amount = item.quantity * item.unitPrice;
      return `  [${item.description}], [${item.quantity}], [${formatCurrency(item.unitPrice)}], [${formatCurrency(amount)}]`;
    })
    .join(',\n');

  return `#let accent-color = rgb("#2563eb")
#let light-gray = rgb("#f3f4f6")

#set page(margin: (top: 2cm, bottom: 1.5cm, left: 2cm, right: 2cm))
#set text(size: 10pt)
#set par(justify: true)

// Header
#grid(
  columns: (1fr, 1fr),
  align(left)[
    #text(size: 24pt, weight: "bold", accent-color)[${data.companyName}]
    #linebreak()
    ${data.companyAddress} #linebreak()
    ${data.companyCity}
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
    #strong("${data.billToName}")\\
    ${data.billToAddress}\\
    ${data.billToCity}\\
    \\
    Contact: ${data.contactName}
  ],
  align(right)[
    *Invoice Number:* #text(accent-color)[${data.invoiceNumber}]\\
    *Date:* ${formatDate(data.date)}\\
    *Due Date:* ${formatDate(data.dueDate)}\\
    *Terms:* ${data.terms}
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
${lineItemsTypst}
)

#v(1cm)

// Totals
#grid(
  columns: (2fr, 1fr),
  align(right)[
    *Subtotal:* #h(1cm) ${formatCurrency(subtotal)}\\
    #text(size: 9pt)[Sales Tax (8.5%):] #h(1cm) ${formatCurrency(tax)}\\
    #line(length: 80%, stroke: light-gray)\\
    *Total Due:* #h(1cm) #text(size: 14pt, accent-color)[${formatCurrency(total)} USD]
  ],
  []
)

#v(2cm)

// Payment terms
#box(fill: light-gray, inset: 12pt)[
  #text(size: 9pt, weight: "bold")[Payment Terms]
  #linebreak()
  Payment is due within 30 days. Please make checks payable to ${data.companyName} or wire to:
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
}

interface InvoiceFormProps {
  onGenerate: (typstContent: string) => void;
}

export default function InvoiceForm({ onGenerate }: InvoiceFormProps) {
  const [data, setData] = useState<InvoiceData>(DEFAULT_INVOICE);

  const subtotal = data.lineItems.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  const tax = subtotal * 0.085;
  const total = subtotal + tax;

  const formatCurrency = (amount: number) => {
    return amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const handleLineItemChange = (id: number, field: keyof LineItem, value: string | number) => {
    setData(prev => ({
      ...prev,
      lineItems: prev.lineItems.map(item =>
        item.id === id ? { ...item, [field]: value } : item
      ),
    }));
  };

  const addLineItem = () => {
    const newId = Math.max(...data.lineItems.map(i => i.id), 0) + 1;
    setData(prev => ({
      ...prev,
      lineItems: [...prev.lineItems, { id: newId, description: '', quantity: 1, unitPrice: 0 }],
    }));
  };

  const removeLineItem = (id: number) => {
    setData(prev => ({
      ...prev,
      lineItems: prev.lineItems.filter(item => item.id !== id),
    }));
  };

  const handleGenerate = () => {
    const typstContent = generateTypstInvoice(data);
    onGenerate(typstContent);
  };

  return (
    <div className="invoice-form">
      <div className="form-section">
        <h3>Your Company</h3>
        <div className="form-row">
          <label>Company Name</label>
          <input
            type="text"
            value={data.companyName}
            onChange={(e) => setData({ ...data, companyName: e.target.value })}
          />
        </div>
        <div className="form-row">
          <label>Address</label>
          <input
            type="text"
            value={data.companyAddress}
            onChange={(e) => setData({ ...data, companyAddress: e.target.value })}
          />
        </div>
        <div className="form-row">
          <label>City</label>
          <input
            type="text"
            value={data.companyCity}
            onChange={(e) => setData({ ...data, companyCity: e.target.value })}
          />
        </div>
      </div>

      <div className="form-section">
        <h3>Bill To</h3>
        <div className="form-row">
          <label>Client Name</label>
          <input
            type="text"
            value={data.billToName}
            onChange={(e) => setData({ ...data, billToName: e.target.value })}
          />
        </div>
        <div className="form-row">
          <label>Address</label>
          <input
            type="text"
            value={data.billToAddress}
            onChange={(e) => setData({ ...data, billToAddress: e.target.value })}
          />
        </div>
        <div className="form-row">
          <label>City</label>
          <input
            type="text"
            value={data.billToCity}
            onChange={(e) => setData({ ...data, billToCity: e.target.value })}
          />
        </div>
        <div className="form-row">
          <label>Contact</label>
          <input
            type="text"
            value={data.contactName}
            onChange={(e) => setData({ ...data, contactName: e.target.value })}
          />
        </div>
      </div>

      <div className="form-section">
        <h3>Invoice Details</h3>
        <div className="form-row-group">
          <div className="form-row">
            <label>Invoice #</label>
            <input
              type="text"
              value={data.invoiceNumber}
              onChange={(e) => setData({ ...data, invoiceNumber: e.target.value })}
            />
          </div>
          <div className="form-row">
            <label>Date</label>
            <input
              type="date"
              value={data.date}
              onChange={(e) => setData({ ...data, date: e.target.value })}
            />
          </div>
          <div className="form-row">
            <label>Due Date</label>
            <input
              type="date"
              value={data.dueDate}
              onChange={(e) => setData({ ...data, dueDate: e.target.value })}
            />
          </div>
          <div className="form-row">
            <label>Terms</label>
            <input
              type="text"
              value={data.terms}
              onChange={(e) => setData({ ...data, terms: e.target.value })}
            />
          </div>
        </div>
      </div>

      <div className="form-section">
        <h3>Line Items</h3>
        <div className="line-items">
          <div className="line-item-header">
            <span>Description</span>
            <span>Qty</span>
            <span>Unit Price</span>
            <span>Amount</span>
            <span></span>
          </div>
          {data.lineItems.map((item) => (
            <div key={item.id} className="line-item">
              <input
                type="text"
                placeholder="Description"
                value={item.description}
                onChange={(e) => handleLineItemChange(item.id, 'description', e.target.value)}
              />
              <input
                type="number"
                min="1"
                value={item.quantity}
                onChange={(e) => handleLineItemChange(item.id, 'quantity', parseInt(e.target.value) || 1)}
              />
              <input
                type="number"
                min="0"
                step="0.01"
                value={item.unitPrice}
                onChange={(e) => handleLineItemChange(item.id, 'unitPrice', parseFloat(e.target.value) || 0)}
              />
              <span className="amount">{formatCurrency(item.quantity * item.unitPrice)}</span>
              <button className="remove-btn" onClick={() => removeLineItem(item.id)}>×</button>
            </div>
          ))}
          <button className="add-item-btn" onClick={addLineItem}>+ Add Item</button>
        </div>

        <div className="totals">
          <div className="total-row">
            <span>Subtotal:</span>
            <span>{formatCurrency(subtotal)}</span>
          </div>
          <div className="total-row">
            <span>Tax (8.5%):</span>
            <span>{formatCurrency(tax)}</span>
          </div>
          <div className="total-row grand-total">
            <span>Total:</span>
            <span>{formatCurrency(total)} USD</span>
          </div>
        </div>
      </div>

      <button className="generate-btn" onClick={handleGenerate}>
        Generate Invoice PDF
      </button>
    </div>
  );
}
