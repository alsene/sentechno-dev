import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { AuthService } from '../services/auth.service';

type AuthMode = 'signin' | 'signup' | 'forgot';

@Component({
  standalone: true,
  selector: 'app-auth',
  imports: [FormsModule, LucideDynamicIcon],
  templateUrl: './auth.component.html',
})
export class AuthComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  mode: AuthMode = 'signin';
  loading: string | null = null;
  error = '';
  notice = '';
  email = '';
  password = '';
  fullName = '';
  showPassword = false;
  private redirect = '';

  async ngOnInit(): Promise<void> {
    this.redirect = this.route.snapshot.queryParamMap.get('redirect') ?? '';
    await this.auth.init();
    if (this.auth.account()) await this.goToDestination();
  }

  changeMode(mode: AuthMode): void {
    this.mode = mode;
    this.error = '';
    this.notice = '';
    this.showPassword = false;
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  private async goToDestination(): Promise<void> {
    const target = this.redirect.startsWith('/') && !this.redirect.startsWith('//') ? this.redirect : '/';
    await this.router.navigateByUrl(target, { replaceUrl: true });
  }

  async submit(): Promise<void> {
    this.error = '';
    this.notice = '';
    this.loading = 'email';
    try {
      if (this.mode === 'forgot') {
        await this.auth.resetPassword(this.email.trim());
        this.notice = 'Si un compte correspond à cette adresse, un lien de réinitialisation vient de vous être envoyé.';
        return;
      }
      if (this.mode === 'signup') {
        if (this.password.length < 8) {
          this.error = 'Le mot de passe doit contenir au moins 8 caractères.';
          return;
        }
        const hasSession = await this.auth.signUp(this.email.trim(), this.password, this.fullName.trim());
        if (hasSession) await this.goToDestination();
        else this.notice = 'Votre compte est créé. Consultez votre boîte e-mail pour confirmer votre adresse avant de vous connecter.';
        return;
      }
      await this.auth.signIn(this.email.trim(), this.password);
      await this.goToDestination();
    } catch (caught) {
      this.error = caught instanceof Error ? caught.message : 'Une erreur est survenue. Réessayez.';
    } finally {
      this.loading = null;
    }
  }

  async socialSignIn(provider: 'google' | 'lovable'): Promise<void> {
    this.error = '';
    this.notice = '';
    this.loading = provider;
    try {
      const redirected = await this.auth.signInWithOAuth(provider, this.redirect || undefined);
      if (!redirected) await this.goToDestination();
    } catch (caught) {
      this.error = caught instanceof Error ? caught.message : 'La connexion a échoué.';
    } finally {
      if (this.loading === provider) this.loading = null;
    }
  }
}
