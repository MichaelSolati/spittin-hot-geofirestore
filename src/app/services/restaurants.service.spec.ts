import { TestBed } from '@angular/core/testing';
import firebase from 'firebase/compat/app';
import 'firebase/compat/firestore';
import { GeoCollectionReference } from 'geofirestore';
import { vi } from 'vitest';

import { RESTAURANTS_COLLECTION } from '../app.config';
import { LocationService } from './location.service';
import { RestaurantsService } from './restaurants.service';

describe('RestaurantsService', () => {
  let service: RestaurantsService;
  let locationService: LocationService;
  let getMock: ReturnType<typeof vi.fn>;
  let nearMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    getMock = vi.fn().mockResolvedValue({
      docs: [
        {
          id: 'abc123',
          data: () => ({
            name: 'Franklin Barbecue',
            type: 'BBQ',
            address: '900 E 11th St',
            coordinates: new firebase.firestore.GeoPoint(30.2701, -97.7313),
          }),
        },
      ],
    });
    nearMock = vi.fn().mockReturnValue({ get: getMock });

    TestBed.configureTestingModule({
      providers: [
        {
          provide: RESTAURANTS_COLLECTION,
          useValue: { near: nearMock } as unknown as GeoCollectionReference,
        },
      ],
    });

    locationService = TestBed.inject(LocationService);
    service = TestBed.inject(RestaurantsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should query nearby restaurants when map center moves more than 0.5 km', async () => {
    const austin = new firebase.firestore.GeoPoint(30.2672, -97.7431);
    locationService.updateMapCenter(austin);
    TestBed.tick();
    await Promise.resolve();

    expect(nearMock).toHaveBeenCalledWith({ center: austin, radius: 0.5 });
    expect(service.restaurants()).toEqual([
      {
        $key: 'abc123',
        name: 'Franklin Barbecue',
        type: 'BBQ',
        address: '900 E 11th St',
        coordinates: new firebase.firestore.GeoPoint(30.2701, -97.7313),
      },
    ]);
  });

  it('should not re-query when map center moves less than 0.5 km', async () => {
    const austin = new firebase.firestore.GeoPoint(30.2672, -97.7431);
    locationService.updateMapCenter(austin);
    TestBed.tick();
    await Promise.resolve();
    expect(nearMock).toHaveBeenCalledTimes(1);

    const nearby = new firebase.firestore.GeoPoint(30.2675, -97.7431);
    locationService.updateMapCenter(nearby);
    TestBed.tick();
    await Promise.resolve();
    expect(nearMock).toHaveBeenCalledTimes(1);
  });
});
