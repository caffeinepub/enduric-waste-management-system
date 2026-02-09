export function printQRCode(qrDataUrl: string, label: string, householdId: string): void {
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('Please allow pop-ups to print the QR code');
    return;
  }

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <title>Print QR Code - ${householdId}</title>
        <style>
          @media print {
            @page {
              margin: 0.5in;
              size: portrait;
            }
            body {
              margin: 0;
              padding: 0;
            }
          }
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
            margin: 0;
            padding: 20px;
            background: white;
          }
          .container {
            text-align: center;
            max-width: 400px;
          }
          h1 {
            font-size: 24px;
            margin-bottom: 8px;
            color: #1a1a1a;
          }
          .subtitle {
            font-size: 16px;
            color: #666;
            margin-bottom: 24px;
          }
          .qr-container {
            background: white;
            padding: 20px;
            border: 2px solid #e5e5e5;
            border-radius: 8px;
            display: inline-block;
          }
          img {
            display: block;
            width: 300px;
            height: 300px;
            image-rendering: pixelated;
          }
          .footer {
            margin-top: 24px;
            font-size: 14px;
            color: #999;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <h1>${label}</h1>
          <div class="subtitle">Household ID: ${householdId}</div>
          <div class="qr-container">
            <img src="${qrDataUrl}" alt="QR Code for ${householdId}" />
          </div>
          <div class="footer">
            Scan this QR code during waste collection
          </div>
        </div>
        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
            }, 250);
          };
          window.onafterprint = function() {
            window.close();
          };
        </script>
      </body>
    </html>
  `;

  printWindow.document.write(html);
  printWindow.document.close();
}
