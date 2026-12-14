import {
  ApplicationConfig,
  InjectionToken,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import firebase from 'firebase/compat/app';
import 'firebase/compat/firestore';
import { GeoCollectionReference, GeoFirestore } from 'geofirestore';

import { environment } from '../environments/environment';

export const RESTAURANTS_COLLECTION = new InjectionToken<GeoCollectionReference>(
  'RESTAURANTS_COLLECTION',
  {
    providedIn: 'root',
    factory: () => {
      if (!firebase.apps.length) {
        firebase.initializeApp(environment.firebase);
      }
      return new GeoFirestore(firebase.firestore()).collection('restaurants');
    },
  },
);

export const appConfig: ApplicationConfig = {
  providers: [provideBrowserGlobalErrorListeners()],
};
