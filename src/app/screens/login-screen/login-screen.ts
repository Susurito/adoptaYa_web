import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login-screen',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login-screen.html',
  styleUrl: './login-screen.scss'
})
export class LoginScreen {
  email = '';
  password = '';

  isLoading = signal(false);
  showError = signal(false);
  errorMessage = signal('');
  showSuccess = signal(false);

  constructor(private authService: AuthService, private router: Router) {}

  handleLogin(): void {
    if (this.isLoading()) return;

    if (!this.email || !this.password) {
      this.errorMessage.set('Por favor ingresa email y contraseña');
      this.showError.set(true);
      return;
    }

    this.isLoading.set(true);
    this.showError.set(false);

    this.authService.login(this.email, this.password).subscribe({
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
          error.error?.error || 'Error al iniciar sesión'
        );
        this.showError.set(true);
      }
    });
  }

  goToRegister(): void {
    this.router.navigate(['/register']);
  }
}
