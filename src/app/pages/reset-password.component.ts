import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

@Component({
  standalone: true,
  selector: 'app-reset-password',
  imports: [FormsModule,RouterLink, LucideDynamicIcon],
  templateUrl: './reset-password.component.html'
  })
export class ResetPasswordComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  status: 'checking' | 'ready' | 'invalid' = 'checking';
  loading = false;
  error = '';
  password = '';
  confirmation = '';

  async ngOnInit(): Promise<void> {
    await this.auth.init();
    const recovery = window.location.hash.includes('type=recovery') || window.location.search.includes('code=');
    this.status = recovery && await this.auth.hasSession() ? 'ready' : 'invalid';
  }

  async submit(): Promise<void> {
    this.error = '';
    if (this.password.length < 8) { this.error = 'Le mot de passe doit contenir au moins 8 caractères.'; return; }
    if (this.password !== this.confirmation) { this.error = 'Les deux mots de passe ne correspondent pas.'; return; }
    this.loading = true;
    try {
      await this.auth.updatePassword(this.password);
      this.toast.success('Votre mot de passe a été modifié.');
      await this.router.navigate(['/'], { replaceUrl: true });
    } catch (caught) {
      this.error = caught instanceof Error ? caught.message : 'Une erreur est survenue.';
    } finally { this.loading = false; }
  }
}
