import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

const API_BASE = 'http://localhost:8080';

export interface Consultation {
  id?: string;
  appointmentId: string;
  bloodPressure: string;
  temperature: string;
  notes: string;
}

@Injectable({ providedIn: 'root' })
export class ConsultationService {
  constructor(private http: HttpClient) {}

  save(appointmentId: string, bloodPressure: string, temperature: string, notes: string): Observable<void> {
    const params = new HttpParams()
      .set('appointmentId', appointmentId)
      .set('bloodPressure', bloodPressure)
      .set('temperature', temperature)
      .set('notes', notes);

    return this.http.post<void>(`${API_BASE}/consultations`, null, { params });
  }

  complete(consultationId: string): Observable<void> {
    return this.http.patch<void>(`${API_BASE}/consultations/${consultationId}/complete`, null);
  }

  listForPatient(patientId: string): Observable<Consultation[]> {
    return this.http.get<Consultation[]>(`${API_BASE}/consultations/patient/${patientId}`);
  }
}
