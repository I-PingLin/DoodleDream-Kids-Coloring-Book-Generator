
import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AIService } from './services/ai.service';
import { PdfService } from './services/pdf.service';
import { ChatBotComponent } from './components/chat-bot.component';

@Component({
  selector: 'app-root',
  imports: [CommonModule, FormsModule, ChatBotComponent],
  templateUrl: './app.component.html',
})
export class AppComponent {
  private aiService = inject(AIService);
  private pdfService = inject(PdfService);

  // Form State
  theme = signal('');
  childName = signal('');
  selectedSize = signal<'1K' | '2K' | '4K'>('1K');

  // App State
  isGenerating = signal(false);
  progressMessage = signal('');
  
  // Book Data
  generatedCover = signal<string | null>(null);
  coverTitle = signal('');
  generatedPages = signal<string[]>([]);

  async startGeneration() {
    if (!this.theme() || !this.childName()) return;

    this.isGenerating.set(true);
    this.generatedPages.set([]);
    this.generatedCover.set(null);
    
    try {
      this.progressMessage.set('Thinking of amazing ideas...');
      const prompts = await this.aiService.generateImagePrompts(this.theme(), this.childName());
      
      if (!prompts) throw new Error('Could not get prompts');

      this.coverTitle.set(prompts.coverTitle);

      // Generate Cover
      this.progressMessage.set('Designing your custom cover...');
      const coverUrl = await this.aiService.generateColoringImage(prompts.coverPrompt, this.selectedSize());
      this.generatedCover.set(coverUrl);

      // Generate Pages sequentially to show progress
      for (let i = 0; i < prompts.pages.length; i++) {
        this.progressMessage.set(`Drawing page ${i + 1} of ${prompts.pages.length}...`);
        const pageUrl = await this.aiService.generateColoringImage(prompts.pages[i], this.selectedSize());
        this.generatedPages.update(pages => [...pages, pageUrl]);
      }

      this.progressMessage.set('All done! Ready to print?');
    } catch (error) {
      console.error(error);
      this.progressMessage.set('Oh no! Something went wrong. Please try again.');
    } finally {
      this.isGenerating.set(false);
    }
  }

  async downloadPdf() {
    if (!this.generatedCover() || this.generatedPages().length === 0) return;
    
    this.progressMessage.set('Assembling your PDF book...');
    await this.pdfService.generateBook(
      this.childName(), 
      this.coverTitle(), 
      this.generatedCover()!, 
      this.generatedPages()
    );
    this.progressMessage.set('Book downloaded! Happy coloring!');
  }

  setSize(size: '1K' | '2K' | '4K') {
    this.selectedSize.set(size);
  }
}
