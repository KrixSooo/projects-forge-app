import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, timer } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { ApiResponse } from '../models/api.model';

export interface ContactFormData {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface ContactResponse {
  success: boolean;
  message: string;
}

@Injectable({ providedIn: 'root' })
export class ContactService {
  private http = inject(HttpClient);
  private readonly API_URL = '/api/contact';

  /**
   * Send a contact form message
   */
  sendMessage(data: ContactFormData): Observable<ContactResponse> {
    // Mock implementation - replace with real API call
    return timer(1500).pipe(
      map(() => {
        // Simulate validation
        if (!data.email || !data.message) {
          throw new Error('Email et message sont requis');
        }

        // Log the message (in production, this would send to backend)
        console.log('Contact message received:', data);

        return {
          success: true,
          message:
            'Votre message a été envoyé avec succès. Nous vous répondrons dans les plus brefs délais.',
        };
      }),
      catchError((error) => {
        throw {
          success: false,
          message: error.message || "Une erreur est survenue lors de l'envoi du message.",
        };
      })
    );
  }

  /**
   * Subscribe to newsletter
   */
  subscribeNewsletter(email: string): Observable<ContactResponse> {
    return timer(800).pipe(
      map(() => {
        if (!email || !email.includes('@')) {
          throw new Error('Email invalide');
        }

        console.log('Newsletter subscription:', email);

        return {
          success: true,
          message: 'Vous êtes maintenant inscrit à notre newsletter.',
        };
      }),
      catchError((error) => {
        throw {
          success: false,
          message: error.message || "Erreur lors de l'inscription.",
        };
      })
    );
  }
}
