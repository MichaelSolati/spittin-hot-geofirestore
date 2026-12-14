import firebase from 'firebase/compat/app';

export interface Restaurant {
  $key: string;
  name: string;
  type: string;
  address: string;
  coordinates: firebase.firestore.GeoPoint;
}
