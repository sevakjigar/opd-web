import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { debounceTime, distinctUntilChanged, startWith } from 'rxjs';
import { Patient, PatientService } from '../../core/services/patient.service';

@Component({
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="page-shell">
      <section class="card">
        <h1>Patients</h1>

        <div class="form-grid">
          <div>
            <form [formGroup]="patientForm" (ngSubmit)="createPatient()">
              <legend>Add patient</legend>

              <label>
                Name
                <input formControlName="name" />
              </label>

              <label>
                Gender
                <select formControlName="gender">
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </label>

              <label>
                Age
                <input type="number" formControlName="age" />
              </label>

              <label>
                Phone
                <input formControlName="phone" />
              </label>

              <button type="submit" [disabled]="patientForm.invalid || saving">Save patient</button>
            </form>
          </div>

          <div>
            <label>
              Search by name or phone
              <input [formControl]="searchControl" placeholder="Search..." />
            </label>

            <div class="result-summary">
              Showing {{ patients.length }} patient{{ patients.length === 1 ? '' : 's' }}
            </div>

            <table class="patient-table" *ngIf="patients.length; else emptyState">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Gender</th>
                  <th>Age</th>
                  <th>Phone</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let patient of patients">
                  <td>{{ patient.id }}</td>
                  <td>{{ patient.name }}</td>
                  <td>{{ patient.gender }}</td>
                  <td>{{ patient.age }}</td>
                  <td>{{ patient.phone }}</td>
                </tr>
              </tbody>
            </table>

            <ng-template #emptyState>
              <p class="empty">No patients found. Add one to get started.</p>
            </ng-template>
          </div>
        </div>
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

      h1 {
        margin-top: 0;
      }

      .form-grid {
        display: grid;
        gap: 1.5rem;
      }

      label {
        display: grid;
        gap: 0.5rem;
        margin-bottom: 1rem;
        font-size: 0.96rem;
        color: #374151;
      }

      input,
      select {
        width: 100%;
        border: 1px solid #d1d5db;
        border-radius: 0.75rem;
        padding: 0.85rem 1rem;
        font: inherit;
      }

      button {
        border: none;
        border-radius: 0.85rem;
        padding: 0.95rem 1.1rem;
        background: #4f46e5;
        color: white;
        cursor: pointer;
        font-weight: 700;
      }

      .result-summary {
        margin: 1rem 0;
        color: #6b7280;
      }

      .patient-table {
        width: 100%;
        border-collapse: collapse;
      }

      .patient-table th,
      .patient-table td {
        padding: 0.85rem 0.75rem;
        border-bottom: 1px solid #e5e7eb;
        text-align: left;
      }

      .empty {
        color: #6b7280;
      }

      @media (min-width: 900px) {
        .form-grid {
          grid-template-columns: 0.95fr 1.05fr;
        }
      }
    `,
  ],
})
export class PatientsComponent {
  private fb = inject(FormBuilder);
  patients: Patient[] = [];
  saving = false;

  patientForm = this.fb.nonNullable.group({
    name: ['', Validators.required],
    gender: ['Male', Validators.required],
    age: [0, [Validators.required, Validators.min(0)]],
    phone: ['', Validators.required],
  });

  searchControl = new FormControl('');

  constructor(private patientService: PatientService) {
    this.searchControl.valueChanges.pipe(startWith(''), debounceTime(250), distinctUntilChanged()).subscribe((value) => {
      this.loadPatients(value || '');
    });
    this.loadPatients();
  }

  loadPatients(query = ''): void {
    const trimmed = query.trim();
    if (!trimmed) {
      this.patientService.list().subscribe((patients) => {
        this.patients = patients;
      });
      return;
    }

    this.patientService.search(trimmed).subscribe((patients) => {
      this.patients = patients;
    });
  }

  createPatient(): void {
    if (this.patientForm.invalid) {
      return;
    }

    this.saving = true;
    this.patientService.create(this.patientForm.getRawValue()).subscribe({
      next: () => {
        this.saving = false;
        this.patientForm.reset({ gender: 'Male', name: '', age: 0, phone: '' });
        this.loadPatients(this.searchControl.value || '');
      },
      error: () => {
        this.saving = false;
      },
    });
  }
}
