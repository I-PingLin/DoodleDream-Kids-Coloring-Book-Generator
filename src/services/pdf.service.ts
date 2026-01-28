
import { Injectable } from '@angular/core';
// Using CDN-based jsPDF if available or assume it's imported via some mechanism
// For this environment, we'll use the script tag in index.html if possible, 
// or dynamic import.
declare const jspdf: any;

@Injectable({ providedIn: 'root' })
export class PdfService {
  
  async generateBook(childName: string, title: string, coverImg: string, pages: string[]) {
    // Ensure jsPDF is loaded
    if (typeof jspdf === 'undefined') {
      await this.loadJsPdf();
    }

    const doc = new jspdf.jsPDF();
    const width = doc.internal.pageSize.getWidth();
    const height = doc.internal.pageSize.getHeight();

    // Cover Page
    doc.setFontSize(30);
    doc.setTextColor(40, 40, 40);
    doc.text(title, width / 2, 40, { align: 'center' });
    
    doc.setFontSize(18);
    doc.text(`A Special Coloring Adventure for`, width / 2, 60, { align: 'center' });
    doc.setFontSize(24);
    doc.text(childName, width / 2, 75, { align: 'center' });

    if (coverImg) {
      doc.addImage(coverImg, 'JPEG', 20, 90, width - 40, width - 40);
    }

    // Individual Pages
    pages.forEach((pageImg, index) => {
      doc.addPage();
      doc.setFontSize(14);
      doc.text(`Page ${index + 1}`, width / 2, 15, { align: 'center' });
      doc.addImage(pageImg, 'JPEG', 10, 25, width - 20, width - 20);
    });

    doc.save(`${childName}_Coloring_Book.pdf`);
  }

  private loadJsPdf(): Promise<void> {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
      script.onload = () => {
        (window as any).jspdf = (window as any).jspdf;
        resolve();
      };
      document.head.appendChild(script);
    });
  }
}
