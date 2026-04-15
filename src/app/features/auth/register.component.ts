import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthPayload, AuthService } from '../../core/services/auth.service';

@Component({
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <section class="card page-card">
      <h1>Register</h1>
      <form [formGroup]="registerForm" (ngSubmit)="submit()">
        <label>
          Username
          <input formControlName="username" />
        </label>

        <label>
          Password
          <input type="password" formControlName="password" />
        </label>

        <button type="submit" [disabled]="registerForm.invalid || loading">Create account</button>
      </form>

      <p class="hint">
        Already registered? <a routerLink="/login">Sign in</a>
      </p>

      <p class="error" *ngIf="error">{{ error }}</p>
      <p class="success" *ngIf="success">{{ success }}</p>
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
        padding: 2rem;
      }

      .page-card {
        max-width: 400px;
        margin: 2rem auto;
        padding: 2rem;
        border-radius: 1rem;
        box-shadow: 0 18px 50px rgba(15, 23, 42, 0.12);
        background: white;
      }

      h1 {
        margin: 0 0 1.25rem;
        font-size: 1.75rem;
      }

      label {
        display: block;
        margin-bottom: 1rem;
        color: #374151;
      }

      input {
        width: 100%;
        border: 1px solid #d1d5db;
        border-radius: 0.75rem;
        padding: 0.9rem 1rem;
        margin-top: 0.5rem;
        font: inherit;
      }

      button {
        width: 100%;
        margin-top: 1rem;
        padding: 0.95rem 1rem;
        border: none;
        border-radius: 0.85rem;
        background: #4f46e5;
        color: white;
        font-weight: 700;
        cursor: pointer;
      }

      .hint {
        margin-top: 1rem;
        color: #6b7280;
      }

      .hint a {
        color: #4338ca;
      }

      .error {
        margin-top: 1rem;
        color: #b91c1c;
      }

      .success {
        margin-top: 1rem;
        color: #166534;
      }
    `,
  ],
})
export class RegisterComponent {
  private fb = inject(FormBuilder);

  registerForm = this.fb.nonNullable.group({
    username: ['', Validators.required],
    password: ['', Validators.required],
  });
  loading = false;
  error = '';
  success = '';

  constructor(private authService: AuthService, private router: Router) {}

  submit(): void {
    if (this.registerForm.invalid) {
      return;
    }

    this.error = '';
    this.success = '';
    this.loading = true;

    this.authService.register(this.registerForm.getRawValue() as AuthPayload).subscribe({
      next: () => {
        this.loading = false;
        this.success = 'Account created successfully. Redirecting to login...';
        window.setTimeout(() => {
          this.router.navigate(['/login']);
        }, 1200);
      },
      error: () => {
        this.loading = false;
        this.error = 'Registration failed. Try a different username.';
      },
    });
  }
}
