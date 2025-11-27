import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface UploadResponse {
  id: string;
  message: string;
}

@Injectable({
  providedIn: 'root',
})
export class drawingService {
  private http = inject(HttpClient);
  private readonly API_URL = '/api/upload';

  uploadDrawing(imageBase64: string, label: string): Observable<UploadResponse> {
    const payload = {
      imageBase64: imageBase64,
      label: label
    };

    return this.http.post<UploadResponse>(this.API_URL, payload);
  }
}
