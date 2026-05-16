import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register-screen',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register-screen.html',
  styleUrl: './register-screen.scss'
})
export class RegisterScreen {
  email = '';
  password = '';
  passwordConfirm = '';
  fullName = '';

  isLoading = signal(false);
  showError = signal(false);
  errorMessage = signal('');
  showSuccess = signal(false);

  constructor(private authService: AuthService, private router: Router) {}

  handleRegister(): void {
    if (this.isLoading()) return;

    // Validaciones
    if (!this.email || !this.password || !this.passwordConfirm || !this.fullName) {
      this.errorMessage.set('Por favor completa todos los campos');
      this.showError.set(true);
      return;
    }

    if (this.password !== this.passwordConfirm) {
      this.errorMessage.set('Las contraseñas no coinciden');
      this.showError.set(true);
      return;
    }

    if (this.password.length < 6) {
      this.errorMessage.set('La contraseña debe tener al menos 6 caracteres');
      this.showError.set(true);
      return;
    }

    this.isLoading.set(true);
    this.showError.set(false);

    this.authService.register(this.email, this.password, this.fullName).subscribe({
      next: (response) => {
        this.isLoading.set(false);
        this.showSuccess.set(true);

        setTimeout(() => {
          this.showSuccess.set(false);
          this.router.navigate(['/']);
        }, 1500);
      },
      error: (error) => {
        this.isLoading.set(false);
        this.errorMessage.set(
          error.error?.error || 'Error al registrarse'
        );
        this.showError.set(true);
      }
    });
  }

  goToLogin(): void {
    this.router.navigate(['/login']);
  }
}
