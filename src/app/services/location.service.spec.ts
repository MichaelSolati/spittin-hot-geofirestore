import { TestBed } from '@angular/core/testing';
import firebase from 'firebase/compat/app';
import 'firebase/compat/firestore';

import { LocationService } from './location.service';

describe('LocationService', () => {
  let service: LocationService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LocationService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should update map center coordinates', () => {
    const target = new firebase.firestore.GeoPoint(30.2672, -97.7431);
    service.updateMapCenter(target);
    expect(service.mapCenter().latitude).toBeCloseTo(30.2672);
    expect(service.mapCenter().longitude).toBeCloseTo(-97.7431);
  });

  it('should stop and restart updating while recentering on user coordinates', () => {
    const moved = new firebase.firestore.GeoPoint(41.8781, -87.6298);
    service.updateMapCenter(moved);
    service.updatingStop();
    expect(service.updating()).toBe(false);

    service.updatingStart();
    expect(service.updating()).toBe(true);
    expect(service.mapCenter()).toEqual(service.coordinates());
  });
});
