import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import firebase from 'firebase/compat/app';
import 'firebase/compat/firestore';
import { GeoCollectionReference } from 'geofirestore';
import { vi } from 'vitest';

import { AppComponent } from './app.component';
import { RESTAURANTS_COLLECTION } from './app.config';
import { GoogleMapsLoaderService } from './services/google-maps-loader.service';

describe('AppComponent', () => {
  const mockCollection = {
    near: vi.fn().mockReturnValue({
      get: vi.fn().mockResolvedValue({ docs: [] }),
    }),
  } as unknown as GeoCollectionReference;

  const mockMapsLoader = {
    isLoaded: signal(false).asReadonly(),
    load: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        { provide: RESTAURANTS_COLLECTION, useValue: mockCollection },
        { provide: GoogleMapsLoaderService, useValue: mockMapsLoader },
      ],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should trigger Google Maps loading on init', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    expect(mockMapsLoader.load).toHaveBeenCalledOnce();
  });

  it('should toggle GPS tracking icon when clicking the FAB button', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    await fixture.whenStable();

    const button: HTMLButtonElement =
      fixture.nativeElement.querySelector('button.fab');
    expect(button.textContent?.trim()).toBe('gps_fixed');

    button.click();
    await fixture.whenStable();
    expect(button.textContent?.trim()).toBe('gps_off');

    button.click();
    await fixture.whenStable();
    expect(button.textContent?.trim()).toBe('gps_fixed');
  });

  it('should format distance between two GeoPoints in miles', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    const start = new firebase.firestore.GeoPoint(40.758, -73.9855);
    const end = new firebase.firestore.GeoPoint(40.7484, -73.9857);
    expect(app.distance(start, end)).toBe('0.7');
  });
});
