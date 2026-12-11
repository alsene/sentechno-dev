import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { createClient, SupabaseClient, User } from '@supabase/supabase-js';
import { createLovableAuth } from '@lovable.dev/cloud-auth-js';
import { Observable, Subscription, firstValueFrom, of } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { IdleService } from './idle.service';
import { UtitlisateurService } from './utilisateur/utitlisateur.service';
import { ProduitService } from './produit/produit.service';
import { WorkflowEmployeService } from './workflow-employe.service';
import { Utilisateur } from '../models/Utilisateur';

export type AppRole = 'admin_rh' | 'manager' | 'employee';
export interface Account {
  id: string;
  email: string;
  name: string;
  avatarUrl: string | null;
  role: AppRole;
  roleLabel: string;
}

export const roleLabels: Record<AppRole, string> = {
  admin_rh: 'Administrateur RH',
  manager: 'Responsable',
  employee: 'Employe',
};

@Injectable({ providedIn: 'root' })
export class AuthService {
  private static readonly TOKEN_STORAGE_KEY = 'effectif_auth_token';
  private readonly platformId = inject(PLATFORM_ID);
  private readonly utilisateurService = inject(UtitlisateurService);
  private readonly produitService = inject(ProduitService);
  private readonly idleService = inject(IdleService);
  private readonly router = inject(Router);
  private readonly workflowEmployeService = inject(WorkflowEmployeService);
  private loggedIn = this.hasStoredToken();
  private idleSubscription?: Subscription;

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      this.idleSubscription = this.idleService.idleTimeout$.subscribe(() => void this.logoutForInactivity());
    }
  }
  private readonly supabase: SupabaseClient = createClient(environment.supabaseUrl, environment.supabasePublishableKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
  });
  private readonly lovableAuth = createLovableAuth();
  private initialization: Promise<void> | null = null;
  readonly account = signal<Account | null>(null);

  init(): Promise<void> {
    this.initialization ??= this.initialize();
    return this.initialization;
  }

  private async initialize(): Promise<void> {
    const { data } = await this.supabase.auth.getSession();
    if (data.session?.user) {
      await this.loadAccount(data.session.user);
      this.idleService.startWatching();
    }
    this.supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') {
        this.account.set(null);
        this.idleService.stopWatching();
      }
      if ((event === 'SIGNED_IN' || event === 'USER_UPDATED') && session?.user) {
        setTimeout(() => {
          void this.loadAccount(session.user);
          this.idleService.startWatching();
        }, 0);
      }
    });
  }

  private async loadAccount(user: User): Promise<void> {
    const [profileResult, rolesResult] = await Promise.all([
      this.supabase.from('profiles').select('full_name, avatar_url').eq('id', user.id).maybeSingle(),
      this.supabase.from('user_roles').select('role').eq('user_id', user.id).limit(1),
    ]);
    if (profileResult.error) throw profileResult.error;
    if (rolesResult.error) throw rolesResult.error;
    const rawRole = rolesResult.data[0]?.role;
    const role: AppRole = rawRole === 'admin_rh' || rawRole === 'manager' ? rawRole : 'employee';
    this.account.set({
      id: user.id,
      email: user.email ?? '',
      name: profileResult.data?.full_name ?? user.user_metadata['full_name'] ?? user.email?.split('@')[0] ?? 'Utilisateur',
      avatarUrl: profileResult.data?.avatar_url ?? null,
      role,
      roleLabel: roleLabels[role],
    });
  }

  login(email: string, password: string): Observable<boolean> {
    return this.utilisateurService.login(email, password).pipe(
      tap((utilisateur) => {
        const token = this.extractToken(utilisateur);
        if (token) {
          this.storeToken(token);
        }
        this.account.set(this.buildAccountFromUtilisateur(utilisateur, email));
        this.loggedIn = true;
        this.idleService.startWatching();
      }),
      map(() => true),
      catchError(() => {
        this.loggedIn = false;
        this.clearToken();
        this.idleService.stopWatching();
        this.account.set(null);
        return of(false);
      })
    );
  }

  private async logoutForInactivity(): Promise<void> {
    if (!this.isLoggedIn()) {
      return;
    }
    try {
      await this.signOut();
    } catch {
      this.clearToken();
      this.loggedIn = false;
      this.account.set(null);
      this.idleService.stopWatching();
      this.clearRuntimeCaches();
    }
    await this.router.navigate(['/auth'], { replaceUrl: true });
    this.reloadApplication();
  }

  async signIn(email: string, password: string): Promise<void> {
    const authenticated = await firstValueFrom(this.login(email, password));
    if (!authenticated) {
      throw new Error('E-mail ou mot de passe incorrect. Verifiez vos identifiants et reessayez.');
    }
  }

  async signUp(email: string, password: string, fullName: string): Promise<boolean> {
    const { data, error } = await this.supabase.auth.signUp({
      email, password, options: { data: { full_name: fullName }, emailRedirectTo: window.location.origin },
    });
    if (error) throw error;
    if (data.session?.user) await this.loadAccount(data.session.user);
    return Boolean(data.session);
  }

  async resetPassword(email: string): Promise<void> {
    const { error } = await this.supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
    if (error) throw error;
  }

  async updatePassword(password: string): Promise<void> {
    const { error } = await this.supabase.auth.updateUser({ password });
    if (error) throw error;
  }

  async signInWithOAuth(provider: 'google' | 'lovable', redirect?: string): Promise<boolean> {
    const authUrl = new URL(`${window.location.origin}/auth`);
    if (redirect) authUrl.searchParams.set('redirect', redirect);
    const result = await this.lovableAuth.signInWithOAuth(provider, { redirect_uri: authUrl.toString() });
    if (result.error) throw result.error;
    if (result.redirected) return true;
    await this.supabase.auth.setSession(result.tokens);
    return false;
  }

  async signOut(): Promise<void> {
    const { error } = await this.supabase.auth.signOut();
    if (error) throw error;
    this.clearToken();
    this.loggedIn = false;
    this.idleService.stopWatching();
    this.account.set(null);
    this.clearRuntimeCaches();
  }

  reloadApplication(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    window.location.reload();
  }

  isLoggedIn(): boolean {
    return Boolean(this.account());
  }

  async hasSession(): Promise<boolean> {
    const { data } = await this.supabase.auth.getSession();
    return Boolean(data.session) || this.hasStoredToken();
  }

  private extractToken(utilisateur: Utilisateur): string | null {
    const data = utilisateur as unknown as Record<string, unknown>;
    const candidate = data['token'] ?? data['accessToken'] ?? data['jwt'];
    return typeof candidate === 'string' && candidate.trim() ? candidate : null;
  }

  private hasStoredToken(): boolean {
    if (!isPlatformBrowser(this.platformId)) {
      return false;
    }
    return Boolean(localStorage.getItem(AuthService.TOKEN_STORAGE_KEY));
  }

  private storeToken(token: string): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    localStorage.setItem(AuthService.TOKEN_STORAGE_KEY, token);
  }

  private clearToken(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    localStorage.removeItem(AuthService.TOKEN_STORAGE_KEY);
  }

  private buildAccountFromUtilisateur(utilisateur: Utilisateur, fallbackEmail: string): Account {
    const data = utilisateur as unknown as Record<string, unknown>;
    const rawRole = typeof data['role'] === 'string' ? data['role'] : '';
    const normalizedRole = rawRole.toLowerCase();
    const role: AppRole = normalizedRole === 'admin_rh' || normalizedRole === 'manager' ? normalizedRole : 'employee';

    const nom = typeof data['nom'] === 'string' ? data['nom'].trim() : '';
    const prenom = typeof data['prenom'] === 'string' ? data['prenom'].trim() : '';
    const email = typeof data['email'] === 'string' && data['email'].trim() ? data['email'].trim() : fallbackEmail;
    const fullName = [prenom, nom].filter(Boolean).join(' ');

    return {
      id: String(data['id'] ?? email),
      email,
      name: fullName || email.split('@')[0] || 'Utilisateur',
      avatarUrl: null,
      role,
      roleLabel: roleLabels[role],
    };
  }

  private clearRuntimeCaches(): void {
    this.produitService.invalidateProduitsCache();
    this.workflowEmployeService.clearDossiersCache();

    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    sessionStorage.clear();
  }
}
