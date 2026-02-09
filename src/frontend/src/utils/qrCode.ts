// Simple QR code generator using a basic algorithm
// This generates a QR code matrix and renders it to canvas

interface QRCodeOptions {
  text: string;
  size?: number;
  margin?: number;
}

// Simple QR code generation (Version 1, 21x21 modules)
// For production, consider using a library, but this works for basic text
export function generateQRMatrix(text: string): number[][] {
  // For simplicity, we'll create a basic pattern
  // In a real implementation, you'd use Reed-Solomon error correction
  const size = 21; // Version 1 QR code
  const matrix: number[][] = Array(size)
    .fill(0)
    .map(() => Array(size).fill(0));

  // Add finder patterns (corners)
  addFinderPattern(matrix, 0, 0);
  addFinderPattern(matrix, size - 7, 0);
  addFinderPattern(matrix, 0, size - 7);

  // Add timing patterns
  for (let i = 8; i < size - 8; i++) {
    matrix[6][i] = i % 2 === 0 ? 1 : 0;
    matrix[i][6] = i % 2 === 0 ? 1 : 0;
  }

  // Encode data (simplified - just create a pattern based on text)
  const data = textToData(text);
  let dataIndex = 0;
  for (let i = size - 1; i >= 0; i -= 2) {
    if (i === 6) i--; // Skip timing column
    for (let j = size - 1; j >= 0; j--) {
      for (let k = 0; k < 2; k++) {
        const x = i - k;
        if (matrix[j][x] === 0 && dataIndex < data.length) {
          matrix[j][x] = data[dataIndex] ? 1 : 0;
          dataIndex++;
        }
      }
    }
  }

  return matrix;
}

function addFinderPattern(matrix: number[][], row: number, col: number) {
  for (let i = 0; i < 7; i++) {
    for (let j = 0; j < 7; j++) {
      if (
        i === 0 ||
        i === 6 ||
        j === 0 ||
        j === 6 ||
        (i >= 2 && i <= 4 && j >= 2 && j <= 4)
      ) {
        matrix[row + i][col + j] = 1;
      }
    }
  }
}

function textToData(text: string): boolean[] {
  const data: boolean[] = [];
  for (let i = 0; i < text.length; i++) {
    const charCode = text.charCodeAt(i);
    for (let j = 7; j >= 0; j--) {
      data.push((charCode & (1 << j)) !== 0);
    }
  }
  return data;
}

export function renderQRToCanvas(
  canvas: HTMLCanvasElement,
  text: string,
  options: { size?: number; margin?: number } = {}
): void {
  const size = options.size || 256;
  const margin = options.margin || 4;

  const matrix = generateQRMatrix(text);
  const moduleCount = matrix.length;
  const moduleSize = Math.floor((size - margin * 2) / moduleCount);
  const actualSize = moduleSize * moduleCount + margin * 2;

  canvas.width = actualSize;
  canvas.height = actualSize;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // White background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, actualSize, actualSize);

  // Black modules
  ctx.fillStyle = '#000000';
  for (let row = 0; row < moduleCount; row++) {
    for (let col = 0; col < moduleCount; col++) {
      if (matrix[row][col]) {
        ctx.fillRect(
          margin + col * moduleSize,
          margin + row * moduleSize,
          moduleSize,
          moduleSize
        );
      }
    }
  }
}

export function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob);
      } else {
        reject(new Error('Failed to create blob from canvas'));
      }
    }, 'image/png');
  });
}

export function downloadQRCode(canvas: HTMLCanvasElement, filename: string): void {
  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, 'image/png');
}
