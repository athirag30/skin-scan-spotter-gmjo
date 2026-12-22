
import { useState, useEffect } from 'react';

import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

import {
  MapPin,
  Search,
  LocateFixed,
  Loader2,
  ExternalLink,
  AlertCircle,
  Navigation,
  Stethoscope,
  Info
} from 'lucide-react';

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap
} from 'react-leaflet';

import L from 'leaflet';

import 'leaflet/dist/leaflet.css';

import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

// ==========================================
// LEAFLET MARKER
// ==========================================

const locationIcon = L.icon({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// ==========================================
// TYPES AND CONSTANTS
// ==========================================

type Position = [number, number];

interface LocationResult {
  position: Position;
  name: string;
}

const DEFAULT_CENTER: Position = [
  20.5937,
  78.9629
];

const locationCache = new Map<
  string,
  LocationResult
>();

let lastGeocodeRequest = 0;

// ==========================================
// MAP CONTROLLER
// ==========================================

function MapController({
  center,
  zoom
}: {
  center: Position;
  zoom: number;
}) {

  const map = useMap();

  useEffect(() => {

    map.invalidateSize();

    map.flyTo(center, zoom, {
      duration: 0.8
    });

  }, [map, center, zoom]);

  return null;
}

// ==========================================
// LOCATION SEARCH
// ==========================================

async function searchLocation(
  query: string
): Promise<LocationResult> {

  const cacheKey = query.trim().toLowerCase();

  const cached = locationCache.get(cacheKey);

  if (cached) {
    return cached;
  }

  // Respect Nominatim request limits.
  const wait = Math.max(
    0,
    1100 - (Date.now() - lastGeocodeRequest)
  );

  if (wait > 0) {

    await new Promise(resolve =>
      setTimeout(resolve, wait)
    );

  }

  lastGeocodeRequest = Date.now();

  const params = new URLSearchParams({
    format: 'jsonv2',
    q: query,
    limit: '1'
  });

  const controller = new AbortController();

  const timer = setTimeout(() => {
    controller.abort();
  }, 15000);

  try {

    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?${params}`,
      {
        headers: {
          Accept: 'application/json'
        },
        signal: controller.signal
      }
    );

    if (!response.ok) {

      throw new Error(
        'Location search is temporarily unavailable. Please try again.'
      );

    }

    const results = await response.json();

    if (
      !Array.isArray(results) ||
      results.length === 0
    ) {

      throw new Error(
        'Location not found. Try entering a city, state and country.'
      );

    }

    const latitude = Number(results[0].lat);
    const longitude = Number(results[0].lon);

    if (
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      Math.abs(latitude) > 90 ||
      Math.abs(longitude) > 180
    ) {

      throw new Error(
        'Invalid location coordinates.'
      );

    }

    const location: LocationResult = {

      position: [
        latitude,
        longitude
      ],

      name: results[0].display_name || query

    };

    locationCache.set(cacheKey, location);

    return location;

  } finally {

    clearTimeout(timer);

  }
}

// ==========================================
// MAIN CLINICS PAGE
// ==========================================

export default function Clinics() {

  const [searchQuery, setSearchQuery] =
    useState('');

  const [mapCenter, setMapCenter] =
    useState<Position>(DEFAULT_CENTER);

  const [mapZoom, setMapZoom] =
    useState(5);

  const [selectedLocation, setSelectedLocation] =
    useState<Position | null>(null);

  const [locationName, setLocationName] =
    useState('');

  const [isLoading, setIsLoading] =
    useState(false);

  const [loadingMessage, setLoadingMessage] =
    useState('');

  const [error, setError] =
    useState('');

  // ========================================
  // UPDATE MAP LOCATION
  // ========================================

  const updateLocation = (
    position: Position,
    name: string
  ) => {

    setSelectedLocation(position);
    setLocationName(name);
    setMapCenter(position);
    setMapZoom(13);
    setError('');

  };

  // ========================================
  // MANUAL SEARCH
  // ========================================

  const handleSearch = async () => {

    const query = searchQuery.trim();

    if (!query || isLoading) {
      return;
    }

    setError('');
    setIsLoading(true);

    setLoadingMessage(
      'Finding your location...'
    );

    try {

      const location =
        await searchLocation(query);

      updateLocation(
        location.position,
        location.name
      );

    } catch (err) {

      if (
        err instanceof Error &&
        err.name === 'AbortError'
      ) {

        setError(
          'Location search timed out. Please try again.'
        );

      } else {

        setError(
          err instanceof Error
            ? err.message
            : 'Unable to find this location.'
        );

      }

    } finally {

      setIsLoading(false);
      setLoadingMessage('');

    }
  };

  // ========================================
  // CURRENT LOCATION
  // ========================================

  const handleCurrentLocation = () => {

    if (isLoading) {
      return;
    }

    setError('');

    if (!window.isSecureContext) {

      setError(
        'Current location requires HTTPS or localhost. Please search for your city manually.'
      );

      return;
    }

    if (!navigator.geolocation) {

      setError(
        'Your browser does not support location detection.'
      );

      return;
    }

    setIsLoading(true);

    setLoadingMessage(
      'Detecting your current location...'
    );

    navigator.geolocation.getCurrentPosition(

      position => {

        const coordinates: Position = [
          position.coords.latitude,
          position.coords.longitude
        ];

        updateLocation(
          coordinates,
          'Your current location'
        );

        setIsLoading(false);
        setLoadingMessage('');

      },

      err => {

        setIsLoading(false);
        setLoadingMessage('');

        if (err.code === 1) {

          setError(
            'Location permission was denied. Please search manually.'
          );

        } else if (err.code === 3) {

          setError(
            'Location detection timed out. Please try again.'
          );

        } else {

          setError(
            'Unable to detect your location.'
          );

        }

      },

      {
        enableHighAccuracy: false,
        timeout: 15000,
        maximumAge: 60000
      }

    );
  };

  // ========================================
  // GOOGLE MAPS SEARCH
  // ========================================

  const openGoogleMaps = (
    category: string
  ) => {

    let query = `${category} near me`;

    if (
      locationName &&
      locationName !== 'Your current location'
    ) {

      query =
        `${category} near ${locationName}`;

    } else if (selectedLocation) {

      query =
        `${category} near ${selectedLocation[0]},${selectedLocation[1]}`;

    } else if (searchQuery.trim()) {

      query =
        `${category} near ${searchQuery.trim()}`;

    }

    const url =
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

    window.open(
      url,
      '_blank',
      'noopener,noreferrer'
    );

  };

  // ========================================
  // RESET MAP
  // ========================================

  const handleReset = () => {

    setSearchQuery('');
    setSelectedLocation(null);
    setLocationName('');
    setMapCenter(DEFAULT_CENTER);
    setMapZoom(5);
    setError('');

  };

  // ========================================
  // PAGE UI
  // ========================================

  return (

    <div className="w-full px-4 md:px-8 py-6">

      {/* PAGE HEADING */}

      <div className="mb-6">

        <h1 className="text-3xl font-bold text-foreground">

          Dermatology Clinics

        </h1>

        <p className="mt-2 text-muted-foreground">

          Find dermatologists and skin health
          specialists near you.

        </p>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* LEFT PANEL */}

        <div className="space-y-4 lg:col-span-1">

          {/* LOCATION SEARCH CARD */}

          <Card className="shadow-sm">

            <CardContent className="p-5">

              <h2 className="text-lg font-semibold mb-4">

                Find Your Location

              </h2>

              <form
                className="flex gap-2"
                onSubmit={e => {
                  e.preventDefault();
                  handleSearch();
                }}
              >

                <div className="relative flex-1 min-w-0">

                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />

                  <Input
                    placeholder="Enter city or area..."
                    className="pl-9"
                    value={searchQuery}
                    onChange={e =>
                      setSearchQuery(e.target.value)
                    }
                    disabled={isLoading}
                    aria-label="Search city or area"
                  />

                </div>

                <Button
                  type="submit"
                  disabled={
                    isLoading ||
                    !searchQuery.trim()
                  }
                >

                  Search

                </Button>

              </form>

              <Button
                variant="outline"
                className="w-full mt-3"
                onClick={handleCurrentLocation}
                disabled={isLoading}
              >

                <LocateFixed className="h-4 w-4 mr-2" />

                Use My Current Location

              </Button>

              <p className="text-xs text-muted-foreground mt-3">

                City searches use OpenStreetMap.
                Your selected location is shared with
                Google Maps when you open a clinic search.

              </p>

              {/* LOADING STATE */}

              {isLoading && (

                <div className="py-8 text-center">

                  <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />

                  <p className="mt-3 text-sm text-muted-foreground">

                    {loadingMessage}

                  </p>

                </div>

              )}

              {/* ERROR STATE */}

              {error && (

                <div
                  role="alert"
                  className="mt-4 p-3 rounded-lg border border-red-200 bg-red-50 dark:bg-red-900/20 dark:border-red-800"
                >

                  <div className="flex items-start gap-2">

                    <AlertCircle className="h-5 w-5 text-red-600 shrink-0" />

                    <p className="text-sm text-red-700 dark:text-red-300">

                      {error}

                    </p>

                  </div>

                </div>

              )}

              {/* SELECTED LOCATION */}

              {selectedLocation && (

                <div className="mt-4 p-4 rounded-lg bg-muted">

                  <div className="flex items-start gap-3">

                    <MapPin className="h-5 w-5 text-primary shrink-0 mt-1" />

                    <div>

                      <p className="text-xs text-muted-foreground mb-1">

                        Selected Location

                      </p>

                      <p className="text-sm font-medium">

                        {locationName}

                      </p>

                    </div>

                  </div>

                  <Button
                    variant="ghost"
                    size="sm"
                    className="mt-3"
                    onClick={handleReset}
                    disabled={isLoading}
                  >

                    Clear Location

                  </Button>

                </div>

              )}

            </CardContent>

          </Card>

          {/* DERMATOLOGIST SEARCH CARD */}

          <Card className="shadow-sm">

            <CardContent className="p-5">

              <div className="flex items-center gap-3 mb-4">

                <div className="p-3 rounded-xl bg-primary/10">

                  <Stethoscope className="h-6 w-6 text-primary" />

                </div>

                <div>

                  <h2 className="font-semibold">

                    Find Nearby Care

                  </h2>

                  <p className="text-xs text-muted-foreground">

                    Search for healthcare professionals

                  </p>

                </div>

              </div>

              <p className="text-sm text-muted-foreground mb-4">

                {selectedLocation
                  ? 'Explore healthcare services near your selected location.'
                  : 'Select a location or search for healthcare services near you.'}

              </p>

              <div className="space-y-3">

                <Button
                  className="w-full h-auto min-h-11 whitespace-normal"
                  onClick={() =>
                    openGoogleMaps('Dermatologists')
                  }
                  disabled={isLoading}
                >

                  <Stethoscope className="h-4 w-4 mr-2 shrink-0" />

                  Find Nearby Dermatologists

                  <ExternalLink className="h-4 w-4 ml-2 shrink-0" />

                </Button>

                <Button
                  variant="outline"
                  className="w-full h-auto min-h-11 whitespace-normal"
                  onClick={() =>
                    openGoogleMaps('Skin clinics')
                  }
                  disabled={isLoading}
                >

                  <MapPin className="h-4 w-4 mr-2" />

                  Find Skin Clinics

                  <ExternalLink className="h-4 w-4 ml-auto" />

                </Button>

                <Button
                  variant="outline"
                  className="w-full h-auto min-h-11 whitespace-normal"
                  onClick={() =>
                    openGoogleMaps('Hospitals with dermatology departments')
                  }
                  disabled={isLoading}
                >

                  <Navigation className="h-4 w-4 mr-2" />

                  Find Dermatology Hospitals

                  <ExternalLink className="h-4 w-4 ml-auto" />

                </Button>

              </div>

              <div className="flex items-start gap-2 mt-4 p-3 rounded-lg bg-muted">

                <Info className="h-4 w-4 shrink-0 mt-0.5 text-muted-foreground" />

                <p className="text-xs text-muted-foreground">

                  Clinic listings, reviews, opening hours
                  and directions are available on Google Maps.
                  Search results open in a new tab.

                </p>

              </div>

            </CardContent>

          </Card>

          {/* MEDICAL NOTICE */}

          <Card className="border-primary/20 bg-primary/5">

            <CardContent className="p-5">

              <h3 className="font-semibold mb-2">

                Finding the Right Care

              </h3>

              <p className="text-sm text-muted-foreground">

                If your skin scan indicates a concerning
                condition, consult a qualified dermatologist
                for professional evaluation.

                SkinScan predictions are not medical diagnoses.

              </p>

            </CardContent>

          </Card>

        </div>

        {/* RIGHT PANEL - MAP */}

        <div className="lg:col-span-2">

          <Card className="overflow-hidden shadow-sm">

            <div className="p-4 border-b flex items-center justify-between gap-3">

              <div>

                <h2 className="font-semibold">

                  Location Map

                </h2>

                <p className="text-xs text-muted-foreground mt-1">

                  Explore your selected area

                </p>

              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={handleReset}
                disabled={isLoading}
              >

                Reset Map

              </Button>

            </div>

            <div className="h-[65vh] min-h-[400px]">

              <MapContainer
                center={DEFAULT_CENTER}
                zoom={5}
                scrollWheelZoom={true}
                style={{
                  height: '100%',
                  width: '100%',
                  zIndex: 0
                }}
              >

                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                <MapController
                  center={mapCenter}
                  zoom={mapZoom}
                />

                {selectedLocation && (

                  <Marker
                    position={selectedLocation}
                    icon={locationIcon}
                  >

                    <Popup>

                      <div className="min-w-[180px]">

                        <h3 className="font-semibold text-sm">

                          Selected Location

                        </h3>

                        <p className="text-sm">

                          {locationName}

                        </p>

                        <button
                          type="button"
                          className="w-full mt-2 px-3 py-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-sm"
                          onClick={() =>
                            openGoogleMaps('Dermatologists')
                          }
                        >

                          Find Nearby Dermatologists

                        </button>

                      </div>

                    </Popup>

                  </Marker>

                )}

              </MapContainer>

            </div>

            <div className="p-4 border-t">

              <div className="flex items-center gap-2 text-xs text-muted-foreground">

                <MapPin className="h-4 w-4 text-primary" />

                The map marker represents your selected
                search location, not a clinic.

              </div>

            </div>

          </Card>

          <p className="mt-3 text-xs text-muted-foreground">

            Map data provided by OpenStreetMap.
            Healthcare listings are accessed through
            Google Maps. Verify clinic services,
            qualifications and availability before visiting.

          </p>

        </div>

      </div>

    </div>

  );
}
