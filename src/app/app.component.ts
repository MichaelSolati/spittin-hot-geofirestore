import {
  Component,
  computed,
  inject,
  OnDestroy,
  OnInit,
  signal,
  viewChild,
} from '@angular/core';
import { GoogleMap, MapInfoWindow, MapMarker } from '@angular/google-maps';
import firebase from 'firebase/compat/app';
import 'firebase/compat/firestore';
import { distance as calculateDistance, LatLngLiteral } from 'geokit';

import { Restaurant } from './models/restaurant.model';
import { GoogleMapsLoaderService } from './services/google-maps-loader.service';
import { LocationService } from './services/location.service';
import { RestaurantsService } from './services/restaurants.service';

@Component({
  selector: 'app-root',
  imports: [GoogleMap, MapMarker, MapInfoWindow],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent implements OnInit, OnDestroy {
  private readonly _ls = inject(LocationService);
  private readonly _rs = inject(RestaurantsService);
  private readonly _mapsLoader = inject(GoogleMapsLoaderService);

  private readonly _map = viewChild(GoogleMap);
  private readonly _infoWindow = viewChild(MapInfoWindow);

  private _lastLocation = new firebase.firestore.GeoPoint(0, 0);

  readonly coordsMap = this._ls.mapCenter;
  readonly coordsUser = this._ls.coordinates;
  readonly restaurants = this._rs.restaurants;
  readonly updating = this._ls.updating;
  readonly mapsLoaded = this._mapsLoader.isLoaded;
  readonly selectedPlace = signal<Restaurant | null>(null);

  readonly coordsMapLiteral = computed(() =>
    this.toLatLngLiteral(this.coordsMap()),
  );
  readonly coordsUserLiteral = computed(() =>
    this.toLatLngLiteral(this.coordsUser()),
  );

  readonly mapOptions: google.maps.MapOptions = {
    zoomControl: false,
    streetViewControl: false,
    fullscreenControl: false,
    gestureHandling: 'greedy',
  };

  readonly userMarkerOptions: google.maps.MarkerOptions = {
    icon: './assets/bluedot.png',
  };

  ngOnInit(): void {
    this._mapsLoader.load();
  }

  ngOnDestroy(): void {
    this._ls.watchStop();
  }

  public centerChange(): void {
    const center = this._map()?.getCenter();
    if (!center) {
      return;
    }

    this._lastLocation = new firebase.firestore.GeoPoint(
      center.lat(),
      center.lng(),
    );

    const userCoords = this.coordsUser();
    if (
      calculateDistance(
        this.toLatLngLiteral(this._lastLocation),
        this.toLatLngLiteral(userCoords),
      ) > 0.005
    ) {
      this._ls.updatingStop();
    }
  }

  public clickedMarker(marker: MapMarker, place: Restaurant): void {
    this.selectedPlace.set(place);
    this._infoWindow()?.open(marker);
  }

  public distance(
    start: firebase.firestore.GeoPoint,
    destination: firebase.firestore.GeoPoint,
  ): string {
    return calculateDistance(
      this.toLatLngLiteral(start),
      this.toLatLngLiteral(destination),
      'miles',
    ).toFixed(1);
  }

  public idle(): void {
    const center = this._map()?.getCenter();
    if (center) {
      this._lastLocation = new firebase.firestore.GeoPoint(
        center.lat(),
        center.lng(),
      );
    }
    this._ls.updateMapCenter(this._lastLocation);
  }

  public toggleWatch(): void {
    if (this.updating()) {
      this._ls.updatingStop();
    } else {
      this._ls.updatingStart();
    }
  }

  public toLatLngLiteral(
    coordinates: firebase.firestore.GeoPoint,
  ): LatLngLiteral {
    return {
      lat: coordinates.latitude,
      lng: coordinates.longitude,
    };
  }
}
