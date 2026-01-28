
import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AIService } from '../services/ai.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-chat-bot',
  imports: [CommonModule, FormsModule],
  template: `
    <div class="fixed bottom-6 right-6 z-50">
      @if (isOpen()) {
        <div class="bg-white rounded-2xl shadow-2xl w-80 h-96 flex flex-col overflow-hidden border-2 border-teal-200">
          <div class="bg-teal-500 p-4 text-white flex justify-between items-center">
            <h3 class="font-kids text-xl">Doodle Helper</h3>
            <button (click)="toggleChat()" class="text-white hover:text-teal-100">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          
          <div class="flex-1 overflow-y-auto p-4 space-y-3 bg-teal-50">
            @for (msg of messages(); track $index) {
              <div [class]="msg.isUser ? 'text-right' : 'text-left'">
                <div [class]="msg.isUser ? 'bg-teal-500 text-white rounded-l-lg rounded-tr-lg' : 'bg-white text-gray-800 rounded-r-lg rounded-tl-lg'" 
                     class="inline-block p-2 text-sm shadow-sm max-w-[80%]">
                  {{ msg.text }}
                </div>
              </div>
            }
            @if (isLoading()) {
              <div class="text-left">
                <div class="bg-white text-gray-400 p-2 rounded-lg text-xs animate-pulse">Thinking...</div>
              </div>
            }
          </div>

          <form (submit)="sendMessage($event)" class="p-3 bg-white border-t border-teal-100 flex gap-2">
            <input 
              [(ngModel)]="userInput" 
              name="userInput"
              placeholder="Ask me something..." 
              class="flex-1 text-sm border-2 border-teal-100 rounded-full px-4 py-2 focus:outline-none focus:border-teal-400"
            />
            <button type="submit" [disabled]="isLoading()" class="bg-teal-500 text-white rounded-full p-2 hover:bg-teal-600 disabled:opacity-50">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
              </svg>
            </button>
          </form>
        </div>
      } @else {
        <button (click)="toggleChat()" class="bg-teal-500 text-white rounded-full p-4 shadow-xl hover:scale-110 transition-transform flex items-center justify-center">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
          </svg>
        </button>
      }
    </div>
  `
})
export class ChatBotComponent {
  private aiService = inject(AIService);
  isOpen = signal(false);
  isLoading = signal(false);
  userInput = '';
  messages = signal<{text: string, isUser: boolean}[]>([
    { text: "Hi! Need some help with your coloring book theme?", isUser: false }
  ]);

  toggleChat() {
    this.isOpen.update(v => !v);
  }

  async sendMessage(event: Event) {
    event.preventDefault();
    if (!this.userInput.trim() || this.isLoading()) return;

    const userText = this.userInput;
    this.userInput = '';
    this.messages.update(m => [...m, { text: userText, isUser: true }]);
    
    this.isLoading.set(true);
    try {
      const response = await this.aiService.chatWithGemini(userText);
      this.messages.update(m => [...m, { text: response, isUser: false }]);
    } catch (err) {
      this.messages.update(m => [...m, { text: "Oops, I'm having trouble thinking right now!", isUser: false }]);
    } finally {
      this.isLoading.set(false);
    }
  }
}
