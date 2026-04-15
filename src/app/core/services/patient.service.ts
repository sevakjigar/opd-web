import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

const API_BASE = 'http://localhost:8080';

export interface Patient {
  id?: string;
  name: string;
  gender: string;
  age: number;
  phone: string;
}

@Injectable({ providedIn: 'root' })
export class PatientService {
  constructor(private http: HttpClient) {}

  create(patient: Patient): Observable<void> {
    return this.http.post<void>(`${API_BASE}/patients`, patient);
  }

  list(): Observable<Patient[]> {
    return this.http.get<Patient[]>(`${API_BASE}/patients`);
  }

  search(query: string): Observable<Patient[]> {
    return this.http.get<Patient[]>(`${API_BASE}/patients/search`, {
      params: {
        query,
      },
    });
  }
}
