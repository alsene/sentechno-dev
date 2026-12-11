import { Component } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import { AppShellComponent } from '../components/app-shell.component';

@Component({
  standalone: true,
  selector: 'app-contacts',
  imports: [AppShellComponent, LucideDynamicIcon],
  template: `
    <app-shell section="Contacts">
      <section class="page-heading">
        <div>
          <p class="eyebrow">Administration</p>
          <h1 class="page-title">Contacts</h1>
          <p class="page-subtitle">Canaux de contact des equipes support, qualite et administration.</p>
        </div>
      </section>

      <section class="department-grid">
        <article class="card card-pad stack">
          <div class="info-item">
            <span><svg lucideIcon="headset" size="18"></svg></span>
            <div><p>Support</p><strong>support@alpha-production.sn</strong></div>
          </div>
          <p class="small muted">Disponible du lundi au vendredi, 8h-18h.</p>
        </article>
        <article class="card card-pad stack">
          <div class="info-item">
            <span><svg lucideIcon="shield-check" size="18"></svg></span>
            <div><p>Assurance qualite</p><strong>qualite@alpha-production.sn</strong></div>
          </div>
          <p class="small muted">Escalade des non-conformites et suivi de lot.</p>
        </article>
        <article class="card card-pad stack">
          <div class="info-item">
            <span><svg lucideIcon="building-2" size="18"></svg></span>
            <div><p>Administration</p><strong>admin@alpha-production.sn</strong></div>
          </div>
          <p class="small muted">Demandes d'acces, profils et parametrage.</p>
        </article>
      </section>
    </app-shell>
  `,
})
export class ContactsComponent {}

