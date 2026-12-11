export type EmployeeStatus = 'Actif' | 'En congé' | 'Télétravail';

export interface Employee {
  id: string;
  name: string;
  role: string;
  department: string;
  status: EmployeeStatus;
  email: string;
  phone: string;
  location: string;
  startDate: string;
  contract: string;
  manager: string;
  leaveBalance: number;
}

export const initialEmployees: Employee[] = [
  { id: 'aminata-diallo', name: 'Aminata Diallo', role: 'Développeuse senior', department: 'Technologie', status: 'Actif', email: 'aminata.diallo@effectif.fr', phone: '+33 6 12 34 56 78', location: 'Paris, France', startDate: '12 mars 2021', contract: 'CDI · Temps plein', manager: 'Julien Roy', leaveBalance: 18 },
  { id: 'marc-tremblay', name: 'Marc Tremblay', role: 'Responsable RH', department: 'Ressources humaines', status: 'Actif', email: 'marc.tremblay@effectif.fr', phone: '+33 6 23 45 67 89', location: 'Lyon, France', startDate: '4 janvier 2019', contract: 'CDI · Temps plein', manager: 'Alassane Sene', leaveBalance: 24 },
  { id: 'fatou-ndiaye', name: 'Fatou Ndiaye', role: 'Comptable', department: 'Finance', status: 'En congé', email: 'fatou.ndiaye@effectif.fr', phone: '+33 6 34 56 78 90', location: 'Lille, France', startDate: '22 septembre 2022', contract: 'CDI · Temps plein', manager: 'Nora Benali', leaveBalance: 11 },
  { id: 'julien-roy', name: 'Julien Roy', role: 'Designer produit', department: 'Technologie', status: 'Actif', email: 'julien.roy@effectif.fr', phone: '+33 6 45 67 89 01', location: 'Paris, France', startDate: '8 juin 2020', contract: 'CDI · Temps plein', manager: 'Aminata Diallo', leaveBalance: 21 },
  { id: 'sophie-gagnon', name: 'Sophie Gagnon', role: 'Chargée marketing', department: 'Marketing', status: 'Télétravail', email: 'sophie.gagnon@effectif.fr', phone: '+33 6 56 78 90 12', location: 'Bordeaux, France', startDate: '15 février 2023', contract: 'CDI · Temps plein', manager: 'Ousmane Ba', leaveBalance: 16 },
  { id: 'ousmane-ba', name: 'Ousmane Ba', role: 'Commercial', department: 'Ventes', status: 'Actif', email: 'ousmane.ba@effectif.fr', phone: '+33 6 67 89 01 23', location: 'Marseille, France', startDate: '2 novembre 2021', contract: 'CDI · Temps plein', manager: 'Nora Benali', leaveBalance: 20 },
  { id: 'mariam-traore', name: 'Mariam Traoré', role: 'Chargée de clientèle', department: 'Support', status: 'Télétravail', email: 'mariam.traore@effectif.fr', phone: '+33 6 78 90 12 34', location: 'Nantes, France', startDate: '18 avril 2024', contract: 'CDI · Temps plein', manager: 'Marc Tremblay', leaveBalance: 22 },
  { id: 'lucas-martin', name: 'Lucas Martin', role: 'Développeur front-end', department: 'Technologie', status: 'Actif', email: 'lucas.martin@effectif.fr', phone: '+33 6 89 01 23 45', location: 'Paris, France', startDate: '7 octobre 2026', contract: 'CDI · Période d’essai', manager: 'Aminata Diallo', leaveBalance: 8 },
  { id: 'nora-benali', name: 'Nora Benali', role: 'Directrice des opérations', department: 'Opérations', status: 'Actif', email: 'nora.benali@effectif.fr', phone: '+33 6 90 12 34 56', location: 'Paris, France', startDate: '10 janvier 2018', contract: 'CDI · Temps plein', manager: 'Alassane Sene', leaveBalance: 26 },
  { id: 'ibrahima-sy', name: 'Ibrahima Sy', role: 'Analyste financier', department: 'Finance', status: 'Actif', email: 'ibrahima.sy@effectif.fr', phone: '+33 6 01 23 45 67', location: 'Lille, France', startDate: '1 septembre 2026', contract: 'CDI · Temps plein', manager: 'Nora Benali', leaveBalance: 12 },
];

export function getInitials(name: string): string {
  return name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase();
}
