import { Component, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Mascota } from '../../models/pet.model';
import { PetCard } from "../../partials/pet-card/pet-card";
import { ApiService } from '../../services/api.service';

interface PetFilters {
  searchTerm: string;
  species: string;
  size: string;
  ageRange: string;
}

@Component({
  selector: 'app-catalogo-screen',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    PetCard
  ],
  templateUrl: './catalogo-screen.html',
  styleUrl: './catalogo-screen.scss',
})
export class CatalogoScreen implements OnInit {
  private allPets = signal<Mascota[]>([]);
  isLoading = signal(false);
  error = signal('');

  searchTerm = '';
  filters: PetFilters = {
    searchTerm: '',
    species: 'all',
    size: 'all',
    ageRange: 'all'
  };

  filteredPets = computed(() => {
    let pets = this.allPets();

    // Filtro local de búsqueda (fallback)
    if (this.filters.searchTerm) {
      pets = pets.filter(pet =>
        pet.nombre.toLowerCase().includes(this.filters.searchTerm.toLowerCase())
      );
    }

    return pets;
  });

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    this.loadPets();
  }

  loadPets(): void {
    this.isLoading.set(true);
    this.error.set('');

    this.apiService.getPets({
      species: this.filters.species,
      size: this.filters.size,
      ageRange: this.filters.ageRange,
      searchTerm: this.filters.searchTerm
    }).subscribe({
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
          this.allPets.set(pets);
        }
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Error fetching pets:', error);
        console.error('Error status:', error.status);
        console.error('Error status text:', error.statusText);
        console.error('Error message:', error.message);
        console.error('Full error object:', JSON.stringify(error, null, 2));
        console.error('Error response:', error.error);
        this.error.set('Error cargando mascotas. Por favor, intenta más tarde.');
        this.isLoading.set(false);
      }
    });
  }

  onSearchChange(): void {
    this.filters.searchTerm = this.searchTerm;
    this.loadPets();
  }

  onFilterChange(): void {
    this.loadPets();
  }

  hasActiveFilters(): boolean {
    return (
      this.filters.species !== 'all' ||
      this.filters.size !== 'all' ||
      this.filters.ageRange !== 'all' ||
      this.searchTerm !== ''
    );
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.filters = {
      searchTerm: '',
      species: 'all',
      size: 'all',
      ageRange: 'all'
    };
    this.loadPets();
  }

  private matchesAgeRange(ageNum: number, range: string): boolean {
    switch (range) {
      case 'young':
        return ageNum <= 2;
      case 'adult':
        return ageNum >= 3 && ageNum <= 7;
      case 'senior':
        return ageNum >= 8;
      default:
        return true;
    }
  }
}
