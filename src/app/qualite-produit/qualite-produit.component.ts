import { Component, inject } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AppShellComponent } from '../components/app-shell.component';
import { SuiviProduitComponent } from '../suivi-produit/suivi-produit.component';
import { ProduitFulmineComponent } from "../produit-fulmine/produit-fulmine.component";
import { ProduitTableauBordComponent } from '../produit-tableau-bord/produit-tableau-bord.component';
import { ProduitService } from '../services/produit/produit.service';

@Component({
  selector: 'app-qualite-produit',
  standalone: true,
  imports: [CommonModule, RouterLink, AppShellComponent,SuiviProduitComponent, ProduitFulmineComponent],
  templateUrl: './qualite-produit.component.html',
  styleUrl: './qualite-produit.component.css'
})
export class QualiteProduitComponent {
  activeSection = 'home';
  auth = inject(AuthService);
  router = inject<any>(Router);
  showSection(section: string): void {
    this.activeSection = section;
  }
  constructor() {
    if (!this.auth.isLoggedIn()) {
      this.router.navigate(['/login']);
    }
  }
}
