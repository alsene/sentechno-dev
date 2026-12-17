import { Component, HostListener, OnDestroy, inject, input } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';
import { getInitials } from '../models/employee';
import { Subscription } from 'rxjs';

@Component({
  standalone: true,
  selector: 'app-shell',
  imports: [RouterLink, RouterLinkActive, LucideDynamicIcon],
  templateUrl: './app-shell.component.html',
})
export class AppShellComponent implements OnDestroy {
  readonly section = input.required<string>();
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly routerEventsSubscription: Subscription;
  isMobileMenuOpen = false;
  readonly navigation = [
    {
      title: '',
      items: [
        { icon: 'layout-dashboard', label: 'Tableau de bord', to: '/', exact: true },
        { icon: 'users', label: 'Employés', to: '/employes', exact: false },
        { icon: 'building-2', label: 'Départements', to: '/departements', exact: false },
        { icon: 'calendar-days', label: 'Congés', to: '/conges', exact: false },
        { icon: 'wallet', label: 'Paie', to: '/paie', exact: false },
        { icon: 'file-text', label: 'Dossiers employés', to: '/dossiers-employes', exact: false },
      ],
    },
    {
      title: 'Production',
      items: [
        { icon: 'chart-column', label: 'Tableau production', to: '/produits/tableau-bord', exact: false },
        { icon: 'package', label: 'Produits', to: '/produits', exact: false },
        { icon: 'shield-check', label: 'Qualité produit', to: '/qualite-produit', exact: false },
      ],
    },
    {
      title: 'Administration',
      items: [
        { icon: 'settings', label: 'Paramètres', to: '/parametres', exact: false },
        { icon: 'sliders-horizontal', label: 'Configuration', to: '/configuration', exact: false },
        { icon: 'briefcase-business', label: 'Employeurs', to: '/employeurs', exact: false },
        { icon: 'calendar-check', label: 'Demandes de congé', to: '/demandes-conge', exact: false },
        { icon: 'id-card', label: 'Profils', to: '/profils', exact: false },
        { icon: 'users-round', label: 'Utilisateurs', to: '/utilisateurs', exact: false },
      ],
    },
  ];

  constructor() {
    this.routerEventsSubscription = this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.closeMobileMenu();
      }
    });
  }

  ngOnDestroy(): void {
    this.routerEventsSubscription.unsubscribe();
  }

  @HostListener('document:keydown.escape')
  onEscapePressed(): void {
    this.closeMobileMenu();
  }

  toggleMobileMenu(): void {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
  }

  closeMobileMenu(): void {
    this.isMobileMenuOpen = false;
  }

  initials(): string { return getInitials(this.auth.account()?.name ?? '…'); }

  async signOut(): Promise<void> {
    this.closeMobileMenu();
    try {
      await this.auth.signOut();
      await this.router.navigate(['/auth'], { replaceUrl: true });
      this.auth.reloadApplication();
    } catch {
      this.toast.error('La déconnexion a échoué. Réessayez.');
    }
  }

  notifications(): void { this.toast.info('Vous avez 3 notifications non lues.'); }
  settings(): void { this.toast.info('Les paramètres seront disponibles prochainement.'); }
}
