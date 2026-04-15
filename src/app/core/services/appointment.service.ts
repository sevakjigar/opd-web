import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

const API_BASE = 'http://localhost:8080';

export interface Appointment {
  id?: string;
  patientId: string;
  doctor: string;
  dateTime: string;
}

@Injectable({ providedIn: 'root' })
export class AppointmentService {
  constructor(private http: HttpClient) {}

  book(patientId: string, doctor: string, dateTime: string): Observable<void> {
    const params = new HttpParams()
      .set('patientId', patientId)
      .set('doctor', doctor)
      .set('dateTime', dateTime);

    return this.http.post<void>(`${API_BASE}/appointments`, null, { params });
  }

  listToday(): Observable<Appointment[]> {
    return this.http.get<Appointment[]>(`${API_BASE}/appointments/today`);
  }
}
