import { Component } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import { AppShellComponent } from '../components/app-shell.component';

@Component({
  standalone: true,
  selector: 'app-about',
  imports: [AppShellComponent, LucideDynamicIcon],
  template: `
    <app-shell section="A propos">
      <section class="page-heading">
        <div>
          <p class="eyebrow">Application</p>
          <h1 class="page-title">A propos</h1>
          <p class="page-subtitle">Plateforme de suivi produit, qualite et administration interne.</p>
        </div>
      </section>

      <section class="card card-pad stack">
        <div class="info-item">
          <span><svg lucideIcon="app-window" size="18"></svg></span>
          <div>
            <p>Version</p>
            <strong>Effectif Angular 2026.11</strong>
          </div>
        </div>
        <div class="info-item">
          <span><svg lucideIcon="git-branch" size="18"></svg></span>
          <div>
            <p>Stack</p>
            <strong>Angular + Supabase + Cloud Auth</strong>
          </div>
        </div>
        <div class="info-item">
          <span><svg lucideIcon="circle-help" size="18"></svg></span>
          <div>
            <p>Support</p>
            <strong>Consultez la section Contacts pour joindre l'equipe</strong>
          </div>
        </div>
      </section>
    </app-shell>
  `,
})
export class AboutComponent {}

