import { useState, useEffect, useRef } from 'react';
import L from 'leaflet';
import { ChevronLeft, ChevronRight, MapPin, Loader2, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/components/AppLayout';
import { getAreas } from '@/services/api';
import { useNavigate } from 'react-router-dom';
import 'leaflet/dist/leaflet.css';

interface BackendArea {
  id: number;
  name: string;
  center_lat: number;
  center_lon: number;
  boundary_type: string;
  radius_meters: number | null;
}

const MapView = () => {
  const [areas, setAreas] = useState<BackendArea[]>([]);
  const [selectedId, setSelectedId] = useState<string>('');
  const [panelOpen, setPanelOpen] = useState(true);
  const [loadingAreas, setLoadingAreas] = useState(true);
  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const navigate = useNavigate();

  const selectedArea = areas.find((a) => String(a.id) === selectedId);

  // Fetch areas from backend
  useEffect(() => {
    getAreas()
      .then((res) => {
        setAreas(res.data.areas || []);
      })
      .catch(() => {
        // Fallback – areas will be empty
      })
      .finally(() => setLoadingAreas(false));
  }, []);

  // Initialize map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, { zoomControl: false }).setView([17.44, 78.38], 12);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>',
    }).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Update map when area changes
  useEffect(() => {
    if (!mapRef.current || !layerGroupRef.current) return;
    layerGroupRef.current.clearLayers();

    if (!selectedArea) return;

    mapRef.current.flyTo([selectedArea.center_lat, selectedArea.center_lon], 14, { duration: 1.2 });

    // Draw circle boundary
    L.circle([selectedArea.center_lat, selectedArea.center_lon], {
      radius: selectedArea.radius_meters || 2000,
      color: 'hsl(31,100%,71%)',
      fillColor: 'hsl(31,100%,71%)',
      fillOpacity: 0.12,
      weight: 2,
    }).addTo(layerGroupRef.current);

    // Center marker
    const icon = L.divIcon({
      html: `<div style="background:hsl(31,100%,71%);width:12px;height:12px;border-radius:50%;border:2px solid white;box-shadow:0 2px 4px rgba(0,0,0,0.3)"></div>`,
      className: '',
      iconSize: [12, 12],
      iconAnchor: [6, 6],
    });
    L.marker([selectedArea.center_lat, selectedArea.center_lon], { icon })
      .bindPopup(`<strong>${selectedArea.name}</strong>`)
      .addTo(layerGroupRef.current);
  }, [selectedArea]);

  // Invalidate map size when panel toggles
  useEffect(() => {
    setTimeout(() => mapRef.current?.invalidateSize(), 350);
  }, [panelOpen]);

  const handleGenerateScore = () => {
    if (selectedArea) {
      navigate(`/score/${selectedArea.id}`);
    }
  };

  return (
    <AppLayout>
      <div className="relative flex h-[calc(100vh-3.5rem)] overflow-hidden">
        {/* Left panel */}
        <div
          className={`absolute md:relative z-10 h-full bg-card border-r border-border transition-all duration-300 overflow-y-auto ${
            panelOpen ? 'w-80' : 'w-0 overflow-hidden'
          }`}
        >
          <div className="p-5 space-y-6">
            <div>
              <h2 className="font-semibold text-sm mb-3">Select Area</h2>
              {loadingAreas ? (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" /> Loading areas...
                </div>
              ) : (
                <Select value={selectedId} onValueChange={setSelectedId}>
                  <SelectTrigger><SelectValue placeholder="Choose an area" /></SelectTrigger>
                  <SelectContent>
                    {areas.map((a) => (
                      <SelectItem key={a.id} value={String(a.id)}>{a.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            {selectedArea && (
              <>
                <div className="space-y-2 text-sm">
                  <h3 className="font-semibold text-sm">Area Details</h3>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Latitude</span>
                    <span className="font-medium text-foreground">{selectedArea.center_lat}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Longitude</span>
                    <span className="font-medium text-foreground">{selectedArea.center_lon}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Radius</span>
                    <span className="font-medium text-foreground">{selectedArea.radius_meters || 2000}m</span>
                  </div>
                </div>

                <Button
                  onClick={handleGenerateScore}
                  className="w-full gradient-warm text-primary-foreground font-semibold"
                  size="lg"
                >
                  <Sparkles className="h-4 w-4 mr-2" />
                  Generate Score
                </Button>

                <p className="text-xs text-muted-foreground text-center">
                  Fetches real infrastructure data from OpenStreetMap and computes your personalized lifestyle score
                </p>
              </>
            )}
          </div>
        </div>

        {/* Toggle panel button */}
        <button
          onClick={() => setPanelOpen(!panelOpen)}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-20 bg-card border border-border rounded-r-lg p-1 shadow-card md:hidden"
          style={{ left: panelOpen ? '320px' : 0 }}
        >
          {panelOpen ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
        </button>

        {/* Map */}
        <div className="flex-1 relative">
          <div ref={mapContainerRef} className="h-full w-full" />

          {!selectedArea && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-[400]">
              <div className="bg-card/90 backdrop-blur-sm rounded-xl border border-border p-6 text-center shadow-card pointer-events-auto">
                <MapPin className="h-8 w-8 text-primary mx-auto mb-3" />
                <p className="font-semibold">Select an area</p>
                <p className="text-sm text-muted-foreground mt-1">Choose from the panel to view on map & generate scores</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
};

export default MapView;
