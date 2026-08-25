import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class PayrollService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:8080/api/v1/payroll';

  processPayroll(payload: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/process`, payload);
  }
}
