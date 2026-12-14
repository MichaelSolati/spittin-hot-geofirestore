import { Injectable, signal } from '@angular/core';

import { environment } from '../../environments/environment';

const CALLBACK_NAME = '__spittinHotGoogleMapsReady';

declare global {
  interface Window {
    [CALLBACK_NAME]?: () => void;
  }
}

@Injectable({
  providedIn: 'root',
})
export class GoogleMapsLoaderService {
  private readonly _isLoaded = signal(false);
  private _loadingStarted = false;

  readonly isLoaded = this._isLoaded.asReadonly();

  load(): void {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return;
    }

    if (window.google?.maps) {
      this._isLoaded.set(true);
      return;
    }

    if (this._loadingStarted) {
      return;
    }

    this._loadingStarted = true;
    window[CALLBACK_NAME] = () => {
      this._isLoaded.set(true);
      delete window[CALLBACK_NAME];
    };

    const script = document.createElement('script');
    script.src =
      `https://maps.googleapis.com/maps/api/js` +
      `?key=${encodeURIComponent(environment.firebase.apiKey)}` +
      `&loading=async&callback=${CALLBACK_NAME}`;
    script.async = true;
    script.defer = true;
    script.onerror = (error) => {
      this._loadingStarted = false;
      console.error('Failed to load Google Maps API:', error);
    };
    document.head.appendChild(script);
  }
}
