export const downloadAsPDF = (title, metaHtml, contentHtml) => {
  const printWindow = window.open('', '_blank', 'width=850,height=900');
  if (!printWindow) {
    alert("Please allow popups to download the PDF");
    return;
  }
  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>${title}</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap');
          body {
            font-family: 'Outfit', sans-serif;
            color: #1e293b;
            margin: 0;
            padding: 40px;
            background-color: #ffffff;
            line-height: 1.5;
          }
          .header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-bottom: 2px solid #f1f5f9;
            padding-bottom: 20px;
            margin-bottom: 25px;
          }
          .logo-section {
            display: flex;
            align-items: center;
            gap: 12px;
          }
          .logo-icon {
            width: 44px;
            height: 44px;
            background: linear-gradient(135deg, #2563eb, #7c3aed);
            border-radius: 12px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-weight: 700;
            font-size: 22px;
            box-shadow: 0 4px 12px rgba(37,99,235,0.2);
          }
          .logo-text {
            font-size: 24px;
            font-weight: 800;
            letter-spacing: -0.03em;
            color: #0f172a;
          }
          .doc-title {
            font-size: 15px;
            font-weight: 700;
            color: #2563eb;
            text-transform: uppercase;
            letter-spacing: 0.08em;
            background: #eff6ff;
            padding: 6px 16px;
            border-radius: 30px;
          }
          .meta-grid {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 16px;
            margin-bottom: 30px;
            background: #f8fafc;
            border-radius: 16px;
            padding: 24px;
            border: 1px solid #f1f5f9;
          }
          .meta-item {
            display: flex;
            flex-direction: column;
            gap: 4px;
          }
          .meta-label {
            font-size: 11px;
            font-weight: 700;
            color: #64748b;
            text-transform: uppercase;
            letter-spacing: 0.05em;
          }
          .meta-value {
            font-size: 14px;
            font-weight: 600;
            color: #334155;
          }
          .section-title {
            font-size: 14px;
            font-weight: 800;
            color: #0f172a;
            margin-top: 30px;
            margin-bottom: 12px;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            display: flex;
            align-items: center;
            gap: 8px;
          }
          .section-title::after {
            content: '';
            flex: 1;
            height: 1px;
            background: #e2e8f0;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 30px;
          }
          th {
            background-color: #f8fafc;
            color: #475569;
            text-align: left;
            padding: 12px 18px;
            font-size: 12px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            border-bottom: 2px solid #e2e8f0;
          }
          td {
            padding: 14px 18px;
            font-size: 14px;
            border-bottom: 1px solid #f1f5f9;
            color: #334155;
          }
          .amount {
            text-align: right;
            font-weight: 600;
          }
          .amount-header {
            text-align: right;
          }
          .total-row {
            background-color: #eff6ff;
            font-weight: 700;
          }
          .total-row td {
            border-top: 2px solid #2563eb;
            border-bottom: 2px solid #2563eb;
            color: #2563eb;
            font-size: 16px;
          }
          .footer {
            margin-top: 60px;
            border-top: 1px solid #f1f5f9;
            padding-top: 20px;
            text-align: center;
            font-size: 12px;
            color: #94a3b8;
          }
          .badge {
            display: inline-block;
            padding: 4px 12px;
            font-size: 11px;
            font-weight: 700;
            border-radius: 20px;
            text-transform: uppercase;
          }
          .badge-success { background: #dcfce7; color: #15803d; }
          .badge-warning { background: #fef9c3; color: #a16207; }
          .badge-danger { background: #fee2e2; color: #b91c1c; }
          .badge-info { background: #e0f2fe; color: #0369a1; }
          @media print {
            body { padding: 20px; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="logo-section">
            <div class="logo-icon">A</div>
            <div class="logo-text">AXCENTRA</div>
          </div>
          <div class="doc-title">${title}</div>
        </div>
        
        <div class="meta-grid">
          ${metaHtml}
        </div>
        
        <div class="content">
          ${contentHtml}
        </div>
        
        <div class="footer">
          © ${new Date().getFullYear()} Axcentra Inc. All rights reserved. This is an official system-generated secure document.
        </div>
        
        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
              window.close();
            }, 300);
          };
        </script>
      </body>
    </html>
  `);
  printWindow.document.close();
};
