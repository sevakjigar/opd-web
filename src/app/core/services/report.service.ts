import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

const API_BASE = 'http://localhost:8080';

export interface DailySummary {
  date: string;
  totalAppointments: number;
  completed: number;
  pending: number;
}

export interface PatientHistoryItem {
  date: string;
  doctor: string;
  bloodPressure: string;
  temperature: string;
  notes: string;
  completed: boolean;
}

@Injectable({ providedIn: 'root' })
export class ReportService {
  constructor(private http: HttpClient) {}

  dailySummary(date: string): Observable<DailySummary> {
    return this.http.get<DailySummary>(`${API_BASE}/reports/daily-summary`, { params: { date } });
  }

  patientHistory(patientId: string): Observable<PatientHistoryItem[]> {
    return this.http.get<PatientHistoryItem[]>(`${API_BASE}/reports/patient-history/${patientId}`);
  }
}
