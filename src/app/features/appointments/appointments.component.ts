import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AppointmentService } from '../../core/services/appointment.service';

@Component({
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="page-shell">
      <section class="card">
        <h1>Appointments</h1>

        <form [formGroup]="appointmentForm" (ngSubmit)="bookAppointment()">
          <label>
            Patient ID
            <input formControlName="patientId" />
          </label>

          <label>
            Doctor
            <input formControlName="doctor" />
          </label>

          <label>
            Date & time
            <input type="datetime-local" formControlName="dateTime" />
          </label>

          <button type="submit" [disabled]="appointmentForm.invalid || saving">Book appointment</button>
        </form>

        <div class="section">
          <h2>Today's appointments</h2>
          <table *ngIf="appointments.length; else none">
            <thead>
              <tr>
                <th>ID</th>
                <th>Patient ID</th>
                <th>Doctor</th>
                <th>Date & time</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let a of appointments">
                <td>{{ a.id }}</td>
                <td>{{ a.patient?.id }}</td>
                <td>{{ a.doctor }}</td>
                <td>{{ a.dateTime }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <ng-template #none>
          <p class="empty">No appointments scheduled for today.</p>
        </ng-template>
      </section>
    </div>
  `,
  styles: [
    `
      .page-shell {
        padding: 2rem;
      }

      .card {
        background: white;
        border-radius: 1rem;
        padding: 1.75rem;
        box-shadow: 0 18px 50px rgba(15, 23, 42, 0.08);
      }

      h1,
      h2 {
        margin-top: 0;
      }

      form {
        display: grid;
        gap: 1rem;
        margin-bottom: 1.5rem;
      }

      label {
        display: grid;
        gap: 0.5rem;
        color: #374151;
      }

      input {
        width: 100%;
        border: 1px solid #d1d5db;
        border-radius: 0.75rem;
        padding: 0.85rem 1rem;
        font: inherit;
      }

      button {
        width: fit-content;
        border: none;
        border-radius: 0.85rem;
        padding: 0.95rem 1.1rem;
        background: #4f46e5;
        color: white;
        font-weight: 700;
        cursor: pointer;
      }

      table {
        width: 100%;
        border-collapse: collapse;
      }

      th,
      td {
        text-align: left;
        padding: 0.85rem 0.75rem;
        border-bottom: 1px solid #e5e7eb;
      }

      .empty {
        color: #6b7280;
      }
    `,
  ],
})
export class AppointmentsComponent {
  private fb = inject(FormBuilder);
  appointments: Array<{ id?: string; patient?: { id: string }; doctor: string; dateTime: string }> = [];
  saving = false;

  appointmentForm = this.fb.nonNullable.group({
    patientId: ['', Validators.required],
    doctor: ['', Validators.required],
    dateTime: ['', Validators.required],
  });

  constructor(private appointmentService: AppointmentService) {
    this.loadToday();
  }

  loadToday(): void {
    this.appointmentService.listToday().subscribe((appointments) => {
      this.appointments = appointments;
    });
  }

  bookAppointment(): void {
    if (this.appointmentForm.invalid) {
      return;
    }

    this.saving = true;
    const { patientId, doctor, dateTime } = this.appointmentForm.getRawValue();
    const dateTimeValue = dateTime.length === 16 ? `${dateTime}:00` : dateTime;

    this.appointmentService.book(patientId, doctor, dateTimeValue).subscribe({
      next: () => {
        this.saving = false;
        this.appointmentForm.reset({ patientId: '', doctor: '', dateTime: '' });
        this.loadToday();
      },
      error: () => {
        this.saving = false;
      },
    });
  }
}
