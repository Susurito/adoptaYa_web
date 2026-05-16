import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { Application, ApplicationStatus, DashboardStatistics } from '../../models/application.model';

@Component({
  selector: 'app-postulaciones-lista-screen',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './postulaciones-lista-screen.html',
  styleUrl: './postulaciones-lista-screen.scss',
})
export class PostulacionesListaScreen implements OnInit {
  applications = signal<Application[]>([]);
  isLoading = signal(true);
  error = signal('');

  stats = computed<DashboardStatistics>(() => {
    const apps = this.applications();
    return {
      total: apps.length,
      approved: apps.filter(a => a.status === 'Aprobada').length,
      pending: apps.filter(a => a.status === 'En revisión').length,
      rejected: apps.filter(a => a.status === 'Rechazada').length,
      dogAdoptions: apps.filter(a => a.status === 'Aprobada' && a.petSpecies === 'Perro').length,
      catAdoptions: apps.filter(a => a.status === 'Aprobada' && a.petSpecies === 'Gato').length
    };
  });

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.isLoading.set(true);
    this.error.set('');

    this.apiService.getApplications().subscribe({
      next: (response: any) => {
        if (response.success) {
          const apps: Application[] = response.data.map((app: any) => ({
            id: app.id,
            applicantName: app.applicantName,
            email: app.email,
            petName: app.petName,
            petSpecies: app.petSpecies,
            status: app.status || 'En revisión',
            experience: app.experience,
            homeEvidence: app.homeEvidence,
            date: app.createdAt ? new Date(app.createdAt).toLocaleDateString() : new Date().toLocaleDateString()
          }));
          this.applications.set(apps);
        }
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Error loading applications:', error);
        this.error.set('Error al cargar las postulaciones. Por favor, intenta de nuevo.');
        this.isLoading.set(false);
      }
    });
  }

  handleStatusChange(id: number, newStatus: ApplicationStatus): void {
    this.apiService.updateApplicationStatus(id, newStatus).subscribe({
      next: (response: any) => {
        if (response.success) {
          this.loadData();
        } else {
          this.error.set('Error al actualizar el estado.');
        }
      },
      error: (error) => {
        console.error('Error updating application status:', error);
        this.error.set('Error al actualizar el estado.');
      }
    });
  }

  getStatusBadgeClass(status: string): string {
    switch (status) {
      case 'En revisión': return 'bg-warning text-dark';
      case 'Aprobada': return 'bg-success';
      case 'Rechazada': return 'bg-danger';
      default: return 'bg-secondary';
    }
  }

  exportToTXT(): void {
    const apps = this.applications();
    let content = "REPORTE COMPLETO DE POSTULACIONES - ADOPTAYA\n";
    content += `Generado el: ${new Date().toLocaleString()}\n`;
    content += "==============================================\n\n";

    apps.forEach(app => {
      content += `ID: #${app.id} | Solicitante: ${app.applicantName}\n`;
      content += `Mascota: ${app.petName} | Estado: ${app.status}\n`;
      content += `Email: ${app.email}\n`;
      content += `Fecha: ${app.date}\n`;
      content += "----------------------------------------------\n";
    });

    this.downloadFile(content, `postulaciones_completo_${Date.now()}.txt`);
  }

  exportSummary(): void {
    const s = this.stats();
    let content = "RESUMEN EJECUTIVO - ADOPTAYA\n";
    content += `Total: ${s.total} | Aprobadas: ${s.approved}\n`;
    content += `Perros Adoptados: ${s.dogAdoptions} | Gatos Adoptados: ${s.catAdoptions}\n`;

    this.downloadFile(content, `resumen_adopciones_${Date.now()}.txt`);
  }

  private downloadFile(content: string, filename: string): void {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    window.URL.revokeObjectURL(url);
  }
}
