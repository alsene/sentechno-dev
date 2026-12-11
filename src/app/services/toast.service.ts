import { Injectable, signal } from '@angular/core';

export interface ToastMessage { id: number; message: string; type: 'success' | 'error' | 'info'; }

@Injectable({ providedIn: 'root' })
export class ToastService {
  readonly messages = signal<ToastMessage[]>([]);

  show(message: string, type: ToastMessage['type'] = 'info'): void {
    const id = Date.now() + Math.random();
    this.messages.update((items) => [...items, { id, message, type }]);
    setTimeout(() => this.dismiss(id), 4500);
  }

  success(message: string): void { this.show(message, 'success'); }
  error(message: string): void { this.show(message, 'error'); }
  info(message: string): void { this.show(message, 'info'); }

  dismiss(id: number): void {
    this.messages.update((items) => items.filter((item) => item.id !== id));
  }
}
