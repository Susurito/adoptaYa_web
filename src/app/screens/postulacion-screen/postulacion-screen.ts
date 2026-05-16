import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { Mascota } from '../../models/pet.model';

@Component({
  selector: 'app-postulacion-screen',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './postulacion-screen.html',
  styleUrl: './postulacion-screen.scss',
})
export class PostulacionScreen implements OnInit {
  formData = signal({
    fullName: '',
    email: '',
    petId: '',
    experience: '',
    homeEvidence: ''
  });

  isSubmitting = signal(false);
  showSuccess = signal(false);
  showError = signal(false);
  errorMessage = signal('');
  isLoadingPets = signal(true);

  petsData = signal<Mascota[]>([]);

  selectedPet = computed(() => {
    const idBusqueda = Number(this.formData().petId);
    return this.petsData().find(p => p.id === idBusqueda);
  });

  constructor(
    private route: ActivatedRoute,
    public router: Router,
    private apiService: ApiService
  ) {}

  ngOnInit(): void {
    this.loadPets();
    const petId = this.route.snapshot.queryParamMap.get('petId');
    if (petId) {
      this.formData.update(prev => ({ ...prev, petId }));
    }
  }

  loadPets(): void {
    this.apiService.getPets({}).subscribe({
      next: (response: any) => {
        if (response.success) {
          const pets: Mascota[] = response.data.map((pet: any) => ({
            id: pet.id,
            nombre: pet.name,
            especie: pet.species,
            edad: pet.age,
            tamano: pet.size,
            descripcion: pet.description,
            imagen: pet.image_url,
            requisitos: pet.requirements
          }));
          this.petsData.set(pets);
        }
        this.isLoadingPets.set(false);
      },
      error: (error) => {
        console.error('Error loading pets:', error);
        this.errorMessage.set('Error al cargar las mascotas. Por favor, recarga la página.');
        this.showError.set(true);
        this.isLoadingPets.set(false);
      }
    });
  }

  handleSubmit(): void {
    if (this.isSubmitting()) return;

    this.isSubmitting.set(true);
    this.showError.set(false);

    const currentPet = this.selectedPet();

    if (!currentPet) {
      this.errorMessage.set('Por favor, selecciona una mascota válida.');
      this.showError.set(true);
      this.isSubmitting.set(false);
      return;
    }

    if (!this.formData().fullName || !this.formData().email) {
      this.errorMessage.set('Por favor, completa todos los campos requeridos.');
      this.showError.set(true);
      this.isSubmitting.set(false);
      return;
    }

    const applicationData = {
      applicant_name: this.formData().fullName,
      email: this.formData().email,
      pet_id: currentPet.id,
      experience: this.formData().experience,
      home_evidence: this.formData().homeEvidence
    };

    this.apiService.createApplication(applicationData).subscribe({
      next: (response: any) => {
        this.isSubmitting.set(false);
        if (response.success) {
          this.showSuccess.set(true);
          setTimeout(() => {
            this.showSuccess.set(false);
            this.router.navigate(['/postulaciones']);
          }, 2500);
        } else {
          this.errorMessage.set(response.error || 'Error al crear la postulación.');
          this.showError.set(true);
        }
      },
      error: (error) => {
        this.isSubmitting.set(false);
        console.error('Error creating application:', error);
        this.errorMessage.set(
          error.error?.error || 'Error al enviar la postulación. Por favor, intenta de nuevo.'
        );
        this.showError.set(true);
      }
    });
  }
}
