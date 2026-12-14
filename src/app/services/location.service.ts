import { Injectable, signal } from '@angular/core';
import firebase from 'firebase/compat/app';
import 'firebase/compat/firestore';

@Injectable({
  providedIn: 'root',
})
export class LocationService {
  private readonly _coordinates = signal(new firebase.firestore.GeoPoint(0, 0));
  private _locationWatch: number | undefined;
  private readonly _mapCenter = signal(new firebase.firestore.GeoPoint(0, 0));
  private readonly _watching = signal(false);
  private readonly _updating = signal(true);

  readonly coordinates = this._coordinates.asReadonly();
  readonly mapCenter = this._mapCenter.asReadonly();
  readonly updating = this._updating.asReadonly();
  readonly watching = this._watching.asReadonly();

  constructor() {
    this._getLocation();
  }

  private _getLocation(): void {
    if (typeof window !== 'undefined' && 'geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position: GeolocationPosition) => {
          const coords = new firebase.firestore.GeoPoint(
            position.coords.latitude,
            position.coords.longitude,
          );
          this._coordinates.set(coords);
          if (this._updating()) {
            this._mapCenter.set(coords);
          }
          this.watchStart();
        },
        (error: GeolocationPositionError) => {
          console.log(error);
        },
      );
    }
  }

  public updateMapCenter(coordinates: firebase.firestore.GeoPoint): void {
    this._mapCenter.set(coordinates);
  }

  public updatingStart(): void {
    this._mapCenter.set(this._coordinates());
    this._updating.set(true);
  }

  public updatingStop(): void {
    this._updating.set(false);
  }

  public watchStart(): void {
    if (
      typeof window !== 'undefined' &&
      'geolocation' in navigator &&
      this._locationWatch === undefined
    ) {
      this._locationWatch = navigator.geolocation.watchPosition(
        (position: GeolocationPosition) => {
          const coords = new firebase.firestore.GeoPoint(
            position.coords.latitude,
            position.coords.longitude,
          );
          this._coordinates.set(coords);
          if (this._updating()) {
            this._mapCenter.set(coords);
          }
        },
        (error: GeolocationPositionError) => {
          console.warn(error);
        },
        { enableHighAccuracy: true, timeout: 500000, maximumAge: 1 },
      );
      this._watching.set(true);
      this._updating.set(true);
    }
  }

  public watchStop(): void {
    if (
      typeof window !== 'undefined' &&
      'geolocation' in navigator &&
      this._locationWatch !== undefined
    ) {
      navigator.geolocation.clearWatch(this._locationWatch);
      this._locationWatch = undefined;
      this._watching.set(false);
      this._updating.set(false);
    }
  }
}
