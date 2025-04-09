
import { useState, useEffect, useRef } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MapPin, Phone, Search, Navigation, Star } from 'lucide-react';
import { Clinic } from '@/types';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix Leaflet icon issue
// Need to reset the default icon paths
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
});

// Mock data - in a real app this would be fetched from a backend
const mockClinics: Clinic[] = [
  {
    id: '1',
    name: 'City Dermatology Center',
    address: '123 Medical Ave, San Francisco, CA',
    phone: '(555) 123-4567',
    specialty: ['Dermatology', 'Skin Cancer Screening'],
    position: [37.7749, -122.4194],
    rating: 4.8
  },
  {
    id: '2',
    name: 'University Hospital Dermatology',
    address: '456 Health Blvd, San Francisco, CA',
    phone: '(555) 987-6543',
    specialty: ['Dermatology', 'Oncology'],
    position: [37.7833, -122.4167],
    rating: 4.5
  },
  {
    id: '3',
    name: 'Skin Health Specialists',
    address: '789 Care Lane, San Francisco, CA',
    phone: '(555) 456-7890',
    specialty: ['Dermatology', 'Cosmetic Dermatology'],
    position: [37.7694, -122.4862],
    rating: 4.9
  },
  {
    id: '4',
    name: 'Advanced Dermatology & Skin Cancer Center',
    address: '101 Wellness Way, San Jose, CA',
    phone: '(555) 222-3333',
    specialty: ['Dermatology', 'Skin Cancer', 'Mohs Surgery'],
    position: [37.3382, -121.8863],
    rating: 4.7
  },
  {
    id: '5',
    name: 'Metro Oncology Center',
    address: '202 Treatment Road, Oakland, CA',
    phone: '(555) 444-5555',
    specialty: ['Oncology', 'Radiation Therapy'],
    position: [37.8044, -122.2711],
    rating: 4.6
  }
];

export default function Clinics() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredClinics, setFilteredClinics] = useState<Clinic[]>(mockClinics);
  const [selectedClinic, setSelectedClinic] = useState<Clinic | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const [mapCenter, setMapCenter] = useState<[number, number]>([37.7749, -122.4194]);
  const [mapZoom, setMapZoom] = useState<number>(11);
  
  useEffect(() => {
    // Filter clinics based on search query
    if (searchQuery) {
      const lowercaseQuery = searchQuery.toLowerCase();
      const filtered = mockClinics.filter(clinic =>
        clinic.name.toLowerCase().includes(lowercaseQuery) ||
        clinic.address.toLowerCase().includes(lowercaseQuery) ||
        clinic.specialty.some(s => s.toLowerCase().includes(lowercaseQuery))
      );
      setFilteredClinics(filtered);
    } else {
      setFilteredClinics(mockClinics);
    }
  }, [searchQuery]);
  
  useEffect(() => {
    // When a clinic is selected, pan the map to its location
    if (selectedClinic && mapRef.current) {
      mapRef.current.setView(selectedClinic.position, 14);
    }
  }, [selectedClinic]);
  
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };
  
  const handleClinicSelect = (clinic: Clinic) => {
    setSelectedClinic(clinic);
  };
  
  const handleGetDirections = (clinic: Clinic) => {
    // Open Google Maps directions in a new tab
    const url = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(clinic.address)}`;
    window.open(url, '_blank');
  };
  
  // Stars for ratings
  const renderStars = (rating: number) => {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    
    return (
      <div className="flex items-center">
        {Array.from({ length: fullStars }).map((_, i) => (
          <Star key={`full-${i}`} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
        ))}
        {hasHalfStar && (
          <Star className="w-4 h-4 text-yellow-400" />
        )}
        <span className="ml-1 text-sm font-medium text-gray-700 dark:text-gray-300">
          {rating.toFixed(1)}
        </span>
      </div>
    );
  };

  // Function to handle when map is created
  const onMapCreated = (map: L.Map) => {
    mapRef.current = map;
  };

  return (
    <div className="py-8 px-4 md:px-8 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-2 text-gray-900 dark:text-white">Dermatology Clinics</h1>
      <p className="text-gray-600 dark:text-gray-400 mb-8">
        Find dermatology and skin cancer specialists near you
      </p>
      
      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-1 space-y-4">
          <Card className="shadow-md border-0">
            <CardContent className="pt-6">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search by city, name or specialty"
                  className="pl-9"
                  value={searchQuery}
                  onChange={handleSearchChange}
                />
              </div>
              
              <div className="mt-4">
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {filteredClinics.length} Clinics Found
                </p>
                <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
                  {filteredClinics.length > 0 ? (
                    filteredClinics.map(clinic => (
                      <Card 
                        key={clinic.id}
                        className={`cursor-pointer transition-all hover:shadow-md ${
                          selectedClinic?.id === clinic.id 
                            ? 'border-medical-blue ring-1 ring-medical-blue' 
                            : 'border-gray-200 dark:border-gray-800'
                        }`}
                        onClick={() => handleClinicSelect(clinic)}
                      >
                        <CardContent className="p-3">
                          <div className="flex justify-between items-start">
                            <div>
                              <h3 className="font-medium text-gray-900 dark:text-white">
                                {clinic.name}
                              </h3>
                              {clinic.rating && (
                                <div className="mt-1">
                                  {renderStars(clinic.rating)}
                                </div>
                              )}
                            </div>
                            <div className="flex flex-wrap gap-1 justify-end">
                              {clinic.specialty.map(spec => (
                                <Badge key={spec} variant="outline" className="text-xs">
                                  {spec}
                                </Badge>
                              ))}
                            </div>
                          </div>
                          <div className="mt-2 text-sm text-gray-600 dark:text-gray-400 flex items-start">
                            <MapPin className="h-4 w-4 mr-1 mt-0.5 flex-shrink-0" />
                            <span>{clinic.address}</span>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-gray-500 dark:text-gray-400">
                        No clinics match your search criteria
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
          
          {selectedClinic && (
            <Card className="shadow-md border-0 animate-fade-in">
              <CardContent className="p-6">
                <h3 className="font-medium text-lg text-gray-900 dark:text-white">
                  {selectedClinic.name}
                </h3>
                
                <div className="mt-3 space-y-3">
                  <div className="flex">
                    <MapPin className="h-5 w-5 text-gray-600 dark:text-gray-400 mr-2 flex-shrink-0" />
                    <p className="text-gray-600 dark:text-gray-400">{selectedClinic.address}</p>
                  </div>
                  <div className="flex">
                    <Phone className="h-5 w-5 text-gray-600 dark:text-gray-400 mr-2 flex-shrink-0" />
                    <p className="text-gray-600 dark:text-gray-400">{selectedClinic.phone}</p>
                  </div>
                </div>
                
                <div className="mt-4">
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Specialties:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {selectedClinic.specialty.map(spec => (
                      <Badge key={spec} variant="secondary" className="text-xs">
                        {spec}
                      </Badge>
                    ))}
                  </div>
                </div>
                
                <Button 
                  className="w-full mt-4 flex items-center justify-center"
                  onClick={() => handleGetDirections(selectedClinic)}
                >
                  <Navigation className="mr-2 h-4 w-4" />
                  Get Directions
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
        
        <div className="md:col-span-2">
          <Card className="h-[70vh] shadow-md border-0 overflow-hidden">
            <div className="h-full w-full relative">
              <MapContainer 
                style={{ height: '100%', width: '100%' }}
                ref={mapRef.current}
                whenReady={onMapCreated}
                defaultCenter={mapCenter}
                defaultZoom={mapZoom}
              >
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {filteredClinics.map((clinic) => (
                  <Marker 
                    key={clinic.id} 
                    position={clinic.position}
                    eventHandlers={{
                      click: () => {
                        handleClinicSelect(clinic);
                      },
                    }}
                  >
                    <Popup>
                      <div className="text-sm">
                        <div className="font-bold">{clinic.name}</div>
                        <div>{clinic.address}</div>
                        <div className="mt-1">
                          {clinic.specialty.join(', ')}
                        </div>
                      </div>
                    </Popup>
                  </Marker>
                ))}
              </MapContainer>
            </div>
          </Card>
        </div>
      </div>
      
      <div className="mt-8 bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-100 dark:border-blue-800">
        <h3 className="font-medium text-blue-800 dark:text-blue-300 mb-2">Finding the Right Care</h3>
        <p className="text-sm text-blue-700 dark:text-blue-400">
          If your skin scan indicates a concerning condition, we recommend consulting with a 
          dermatologist for professional evaluation. Early detection and treatment of skin 
          conditions, especially potential skin cancers, can significantly improve outcomes.
        </p>
      </div>
    </div>
  );
}
