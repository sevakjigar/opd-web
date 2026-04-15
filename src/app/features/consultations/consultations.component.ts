import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ConsultationService } from '../../core/services/consultation.service';

@Component({
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="page-shell">
      <section class="card">
        <h1>Consultations</h1>

        <form [formGroup]="consultationForm" (ngSubmit)="saveConsultation()">
          <label>
            Appointment ID
            <input formControlName="appointmentId" />
          </label>

          <label>
            Blood pressure
            <input formControlName="bloodPressure" placeholder="120/80" />
          </label>

          <label>
            Temperature
            <input formControlName="temperature" placeholder="37°C" />
          </label>

          <label>
            Notes
            <textarea formControlName="notes" rows="3"></textarea>
          </label>

          <button type="submit" [disabled]="consultationForm.invalid || saving">Save consultation</button>
        </form>

        <form [formGroup]="findPatientForm" class="lookup-form" (ngSubmit)="loadConsultations()">
          <label>
            Patient ID
            <input formControlName="patientId" />
          </label>

          <button type="submit" [disabled]="findPatientForm.invalid">Load history</button>
        </form>

        <div *ngIf="consultations.length; else noConsultations">
          <h2>Completed consultations</h2>
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Appointment</th>
                <th>BP</th>
                <th>Temp</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let consultation of consultations">
                <td>{{ consultation.id }}</td>
                <td>{{ consultation.appointmentId }}</td>
                <td>{{ consultation.bloodPressure }}</td>
                <td>{{ consultation.temperature }}</td>
                <td>{{ consultation.notes }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <ng-template #noConsultations>
          <p class="empty">No consultations found for this patient.</p>
        </ng-template>

        <form [formGroup]="completeForm" class="complete-form" (ngSubmit)="completeConsultation()">
          <label>
            Consultation ID
            <input formControlName="consultationId" />
          </label>

          <button type="submit" [disabled]="completeForm.invalid">Mark complete</button>
        </form>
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

      input,
      textarea {
        width: 100%;
        border: 1px solid #d1d5db;
        border-radius: 0.75rem;
        padding: 0.85rem 1rem;
        font: inherit;
      }

      textarea {
        resize: vertical;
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
        margin-bottom: 1.5rem;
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
export class ConsultationsComponent {
  private fb = inject(FormBuilder);
  consultations: Array<{ id?: string; appointmentId: string; bloodPressure: string; temperature: string; notes: string }> = [];
  saving = false;

  consultationForm = this.fb.nonNullable.group({
    appointmentId: ['', Validators.required],
    bloodPressure: ['', Validators.required],
    temperature: ['', Validators.required],
    notes: [''],
  });

  findPatientForm = this.fb.nonNullable.group({
    patientId: ['', Validators.required],
  });

  completeForm = this.fb.nonNullable.group({
    consultationId: ['', Validators.required],
  });

  constructor(private consultationService: ConsultationService) {}

  saveConsultation(): void {
    if (this.consultationForm.invalid) {
      return;
    }

    this.saving = true;
    const { appointmentId, bloodPressure, temperature, notes } = this.consultationForm.getRawValue();

    this.consultationService.save(appointmentId, bloodPressure, temperature, notes).subscribe({
      next: () => {
        this.saving = false;
        this.consultationForm.reset({ appointmentId: '', bloodPressure: '', temperature: '', notes: '' });
      },
      error: () => {
        this.saving = false;
      },
    });
  }

  loadConsultations(): void {
    if (this.findPatientForm.invalid) {
      return;
    }

    const { patientId } = this.findPatientForm.getRawValue();
    this.consultationService.listForPatient(patientId).subscribe((consultations) => {
      this.consultations = consultations;
    });
  }

  completeConsultation(): void {
    if (this.completeForm.invalid) {
      return;
    }

    const { consultationId } = this.completeForm.getRawValue();
    this.consultationService.complete(consultationId).subscribe({
      next: () => {
        this.completeForm.reset({ consultationId: '' });
      },
      error: () => {
      },
    });
  }
}
