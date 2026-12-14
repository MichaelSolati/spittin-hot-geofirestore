import { effect, inject, Injectable, signal } from '@angular/core';
import firebase from 'firebase/compat/app';
import 'firebase/compat/firestore';
import { distance as calculateDistance, LatLngLiteral } from 'geokit';

import { RESTAURANTS_COLLECTION } from '../app.config';
import { Restaurant } from '../models/restaurant.model';
import { LocationService } from './location.service';

@Injectable({
  providedIn: 'root',
})
export class RestaurantsService {
  private readonly _collection = inject(RESTAURANTS_COLLECTION);
  private readonly _ls = inject(LocationService);
  private _previousCoords = new firebase.firestore.GeoPoint(0, 0);
  private readonly _restaurants = signal<Restaurant[]>([]);

  readonly restaurants = this._restaurants.asReadonly();

  constructor() {
    effect(() => {
      const center = this._ls.mapCenter();
      if (
        calculateDistance(
          this._geopoint2Literal(center),
          this._geopoint2Literal(this._previousCoords),
        ) > 0.5
      ) {
        this._previousCoords = center;
        console.log('Updating Center Of Query');
        this._query(center);
      }
    });
  }

  private _query(center = this._previousCoords): void {
    const query = this._collection.near({ center, radius: 0.5 });

    query
      .get()
      .then((snapshot) => {
        console.log('New Snapshot');
        const docs: Restaurant[] = snapshot.docs.map((doc) => ({
          $key: doc.id,
          ...(doc.data() as unknown as Omit<Restaurant, '$key'>),
        }));
        this._restaurants.set(docs);
      })
      .catch((error) => {
        console.error('GeoFirestore query failed:', error);
      });
  }

  private _geopoint2Literal(
    coordinates: firebase.firestore.GeoPoint,
  ): LatLngLiteral {
    return {
      lat: coordinates.latitude,
      lng: coordinates.longitude,
    };
  }
}
