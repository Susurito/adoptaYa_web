import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-contacto-screen',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './contacto-screen.html',
  styleUrl: './contacto-screen.scss',
})
export class ContactoScreen {
  formData = {
    name: '',
    email: '',
    message: ''
  };

  isSubmitting = false;
  showSuccess = false;

  handleSubmit() {
    this.isSubmitting = true;

    // Simulamos una llamada a API (Requisito de interactividad)
    setTimeout(() => {
      this.isSubmitting = false;
      this.showSuccess = true;

      // Limpiar formulario
      this.formData = { name: '', email: '', message: '' };

      // Ocultar mensaje de éxito tras 5 segundos
      setTimeout(() => {
        this.showSuccess = false;
      }, 5000);
    }, 1500);
  }

  closeAlert() {
    this.showSuccess = false;
  }
}
