import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { AppShellComponent } from '../components/app-shell.component';

@Component({
  standalone: true,
  selector: 'app-settings',
  imports: [AppShellComponent, RouterLink, LucideDynamicIcon],
  template: `
    <app-shell section="Parametres">
      <section class="page-heading">
        <div>
          <p class="eyebrow">Administration</p>
          <h1 class="page-title">Parametres</h1>
          <p class="page-subtitle">Centralisez vos regles metier et votre securite applicative.</p>
        </div>
      </section>

      <section class="content-grid">
        <article class="card card-pad stack">
          <div class="info-item">
            <span><svg lucideIcon="shield-check" size="18"></svg></span>
            <div>
              <p>Acces</p>
              <strong>Politiques de role et permissions utilisateurs</strong>
            </div>
          </div>
          <div class="info-item">
            <span><svg lucideIcon="database" size="18"></svg></span>
            <div>
              <p>Donnees</p>
              <strong>Retention, export et archivage des traces</strong>
            </div>
          </div>
          <div class="info-item">
            <span><svg lucideIcon="bell-ring" size="18"></svg></span>
            <div>
              <p>Alertes</p>
              <strong>Regles de notification par e-mail et tableau de bord</strong>
            </div>
          </div>
        </article>

        <article class="card card-pad stack">
          <h2 class="card-title">Raccourcis</h2>
          <a class="btn btn-outline" routerLink="/configuration">Ouvrir la configuration</a>
          <a class="btn btn-outline" routerLink="/utilisateurs">Gerer les utilisateurs</a>
          <a class="btn btn-outline" routerLink="/profils">Gerer les profils</a>
        </article>
      </section>
    </app-shell>
  `,
})
export class SettingsComponent {}

