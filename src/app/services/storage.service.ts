import { Injectable } from '@angular/core';
import {
  Application,
  CreateApplicationDTO,
  ApplicationStatus,
  ApplicationIdentifier
} from '../models/application.model';

@Injectable({
  providedIn: 'root' // <-- Esto permite que Angular lo inyecte automáticamente
})
export class StorageService {
  private static readonly STORAGE_KEY = 'adoptaya_applications';

  constructor() { } // Constructor público estándar de Angular

  public saveApplication(applicationData: CreateApplicationDTO): Application | null {
    try {
      const applications = this.getAllApplications();
      const isDuplicate = this.checkDuplicate({
        applicantName: applicationData.applicantName,
        petId: applicationData.petId
      }, applications);

      if (isDuplicate) return null;

      const newId = applications.length > 0
        ? Math.max(...applications.map(app => app.id)) + 1
        : 1;

      const newApplication: Application = {
        ...applicationData,
        id: newId,
        status: 'En revisión',
        date: new Date().toISOString().split('T')[0]
      };

      applications.push(newApplication);
      this.saveToStorage(applications);
      return newApplication;
    } catch (error) {
      throw new Error('No se pudo guardar la postulación');
    }
  }

  public getAllApplications(): Application[] {
    const data = localStorage.getItem(StorageService.STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  }

  public updateApplicationStatus(applicationId: number, newStatus: ApplicationStatus): boolean {
    const applications = this.getAllApplications();
    const index = applications.findIndex(app => app.id === applicationId);
    if (index === -1) return false;

    applications[index] = { ...applications[index], status: (newStatus as any) };
    this.saveToStorage(applications);
    return true;
  }

  public deleteApplication(applicationId: number): boolean {
    const applications = this.getAllApplications();
    const filtered = applications.filter(app => app.id !== applicationId);
    if (filtered.length === applications.length) return false;
    this.saveToStorage(filtered);
    return true;
  }

  private checkDuplicate(identifier: ApplicationIdentifier, applications: Application[]): boolean {
    return applications.some(
      app => app.applicantName.toLowerCase().trim() === identifier.applicantName.toLowerCase().trim() &&
        app.petId === identifier.petId
    );
  }

  private saveToStorage(applications: Application[]): void {
    localStorage.setItem(StorageService.STORAGE_KEY, JSON.stringify(applications));
  }
}
