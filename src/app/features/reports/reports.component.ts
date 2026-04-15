import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { DailySummary, PatientHistoryItem, ReportService } from '../../core/services/report.service';

@Component({
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="page-shell">
      <section class="card">
        <h1>Reports</h1>

        <form [formGroup]="dailySummaryForm" (ngSubmit)="loadDailySummary()">
          <label>
            Date
            <input type="date" formControlName="date" />
          </label>
          <button type="submit" [disabled]="dailySummaryForm.invalid">Load daily summary</button>
        </form>

        <div class="report-result" *ngIf="dailySummary">
          <h2>Daily summary</h2>
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Total Appointments</th>
                <th>Completed</th>
                <th>Pending</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>{{ dailySummary.date }}</td>
                <td>{{ dailySummary.totalAppointments }}</td>
                <td>{{ dailySummary.completed }}</td>
                <td>{{ dailySummary.pending }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <form [formGroup]="patientHistoryForm" (ngSubmit)="loadPatientHistory()">
          <label>
            Patient ID
            <input formControlName="patientId" />
          </label>
          <button type="submit" [disabled]="patientHistoryForm.invalid">Load patient history</button>
        </form>

        <div class="report-result" *ngIf="patientHistory.length">
          <h2>Patient history</h2>
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Doctor</th>
                <th>Blood Pressure</th>
                <th>Temperature</th>
                <th>Notes</th>
                <th>Completed</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let item of patientHistory">
                <td>{{ item.date }}</td>
                <td>{{ item.doctor }}</td>
                <td>{{ item.bloodPressure ?? '-' }}</td>
                <td>{{ item.temperature ?? '-' }}</td>
                <td>{{ item.notes ?? '-' }}</td>
                <td>{{ item.completed ? 'Yes' : 'No' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `,
  styles: [
    `
      .page-shell { padding: 2rem; }

      .card {
        background: white;
        border-radius: 1rem;
        padding: 1.75rem;
        box-shadow: 0 18px 50px rgba(15, 23, 42, 0.08);
      }

      h1, h2 { margin-top: 0; }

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

      .report-result { margin-top: 1rem; }

      table {
        width: 100%;
        border-collapse: collapse;
        margin-bottom: 1.5rem;
      }

      th, td {
        text-align: left;
        padding: 0.85rem 0.75rem;
        border-bottom: 1px solid #e5e7eb;
      }
    `,
  ],
})
export class ReportsComponent {
  private fb = inject(FormBuilder);
  dailySummaryForm: FormGroup;
  patientHistoryForm: FormGroup;

  dailySummary: DailySummary | null = null;
  patientHistory: PatientHistoryItem[] = [];

  constructor(private reportService: ReportService) {
    this.dailySummaryForm = this.fb.nonNullable.group({
      date: [new Date().toISOString().slice(0, 10), Validators.required],
    });
    this.patientHistoryForm = this.fb.nonNullable.group({
      patientId: ['', Validators.required],
    });
  }

  loadDailySummary(): void {
    if (this.dailySummaryForm.invalid) return;
    const { date } = this.dailySummaryForm.getRawValue();
    this.reportService.dailySummary(date).subscribe((result) => {
      this.dailySummary = result;
    });
  }

  loadPatientHistory(): void {
    if (this.patientHistoryForm.invalid) return;
    const { patientId } = this.patientHistoryForm.getRawValue();
    this.reportService.patientHistory(patientId).subscribe((result) => {
      this.patientHistory = result;
    });
  }
}
