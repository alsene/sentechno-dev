import { Component, inject } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import { ToastService } from '../services/toast.service';

@Component({
  standalone: true,
  selector: 'app-toast',
  imports: [LucideDynamicIcon],
  template: `
    <div class="toast-region" aria-live="polite">
      @for (toast of toast(); track toast.id) {
        <div class="toast toast-{{toast.type}}" role="status">
          <svg lucideIcon="{{toast.type === 'success' ? 'circle-check-big' : toast.type === 'error' ? 'shield-x' : 'bell'}}" size="18"></svg>
          <span>{{toast.message}}</span>
          <button type="button" aria-label="Fermer" (click)="toastService.dismiss(toast.id)"><svg lucideIcon="x" size="16"></svg></button>
        </div>
      }
    </div>
  `,
})
export class ToastComponent {
  readonly toastService = inject(ToastService);
  readonly toast = this.toastService.messages;
}
