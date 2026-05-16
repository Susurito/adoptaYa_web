import { Component, OnInit } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { ActivatedRoute, RouterLink, Router } from '@angular/router';
import { LISTA_MASCOTAS } from '../../data/mascotas';
import { Mascota } from '../../models/pet.model';

@Component({
  selector: 'app-detalle-screen',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
  ],
  templateUrl: './detalle-screen.html',
  styleUrl: './detalle-screen.scss',
})
export class DetalleScreen implements OnInit {
  pet?: Mascota;

  constructor(
    private route: ActivatedRoute,
    private location: Location,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Obtener el ID de la mascota desde la URL
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.pet = LISTA_MASCOTAS.find(p => p.id === id);
  }

  goBack(): void {
    this.location.back(); // Navegación hacia atrás nativa
  }

  getSizeBadgeClass(size: string): string {
    switch (size) {
      case 'Pequeño': return 'badge-size-small';
      case 'Mediano': return 'badge-size-medium';
      case 'Grande': return 'badge-size-large';
      default: return 'bg-secondary';
    }
  }
}
