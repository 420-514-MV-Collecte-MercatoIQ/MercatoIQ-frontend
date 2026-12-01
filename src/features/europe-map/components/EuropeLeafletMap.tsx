import { useCallback, useEffect, useMemo, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useThemeOptional } from '../../../shared/context/ThemeContext';
import { getCompetitionLabel } from '../../../shared/types/constants';
import type { EuropeanClubGeoProfile } from '../data/europeanClubsGeo';
import './europeMapLeaflet.css';

interface EuropeLeafletMapProps {
  clubs: EuropeanClubGeoProfile[];
  selectedClubId: number | null;
  activeLeague: string;
  onSelectClub: (club: EuropeanClubGeoProfile) => void;
}

const EUROPE_CENTER: L.LatLngTuple = [47.2, 5.2];
const EUROPE_ZOOM = 5;

const BASEMAP_TILES = {
  light: {
    base: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}',
    labels:
      'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}',
  },
  dark: {
    base: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
    labels:
      'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}',
  },
} as const;

function getClubMonogram(name: string): string {
  const words = name
    .replace(/\b(FC|CF|AC|AS|BC|SC|SSC|VfB)\b/gi, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return (words[0] || name).slice(0, 3).toUpperCase();
}

function hasMeasurableLayout(element: HTMLElement | null): boolean {
  if (!element) return false;
  const rect = element.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0;
}

function resolveMarkerPositions(
  clubs: EuropeanClubGeoProfile[],
): Map<number, [number, number]> {
  const groups = new Map<string, EuropeanClubGeoProfile[]>();
  for (const club of clubs) {
    const key = `${club.lat.toFixed(3)},${club.lng.toFixed(3)}`;
    const list = groups.get(key) ?? [];
    list.push(club);
    groups.set(key, list);
  }

  const positions = new Map<number, [number, number]>();
  for (const group of groups.values()) {
    if (group.length === 1) {
      positions.set(group[0].club_id, [group[0].lat, group[0].lng]);
      continue;
    }
    const mid = (group.length - 1) / 2;
    group.forEach((club, index) => {
      const lngOffset = (index - mid) * 0.05;
      positions.set(club.club_id, [club.lat, club.lng + lngOffset]);
    });
  }
  return positions;
}

export function EuropeLeafletMap({
  clubs,
  selectedClubId,
  activeLeague,
  onSelectClub,
}: EuropeLeafletMapProps) {
  const { t } = useTranslation();
  const theme = useThemeOptional();

  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.LayerGroup | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const onSelectClubRef = useRef(onSelectClub);
  const hasMountedLeagueEffectRef = useRef(false);

  useEffect(() => {
    onSelectClubRef.current = onSelectClub;
  }, [onSelectClub]);

  const markerPositions = useMemo(() => resolveMarkerPositions(clubs), [clubs]);

  // Initialize Leaflet instance once
  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const map = L.map(el, {
      center: EUROPE_CENTER,
      zoom: EUROPE_ZOOM,
      minZoom: 4,
      maxZoom: 15,
      zoomControl: false,
      scrollWheelZoom: true,
    });

    L.control.zoom({ position: 'bottomright' }).addTo(map);
    const markersLayer = L.layerGroup().addTo(map);

    mapRef.current = map;
    markersLayerRef.current = markersLayer;

    return () => {
      markersLayer.clearLayers();
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  // Swap free Esri World Gray Canvas basemap tiles when Light/Dark theme toggles
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      tileLayerRef.current.remove();
      tileLayerRef.current = null;
    }

    const urls = theme === 'dark' ? BASEMAP_TILES.dark : BASEMAP_TILES.light;
    const baseLayer = L.tileLayer(urls.base, {
      maxZoom: 16,
      minZoom: 4,
      attribution: 'Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ',
    });
    const labelsLayer = L.tileLayer(urls.labels, {
      maxZoom: 16,
      minZoom: 4,
    });

    const group = L.layerGroup([baseLayer, labelsLayer]).addTo(map);
    tileLayerRef.current = group;
  }, [theme]);

  // Render interactive crest markers via safe DOM nodes
  useEffect(() => {
    const map = mapRef.current;
    const markersLayer = markersLayerRef.current;
    if (!map || !markersLayer) return;

    markersLayer.clearLayers();

    for (const club of clubs) {
      const coords = markerPositions.get(club.club_id) ?? [club.lat, club.lng];
      const isSelected = club.club_id === selectedClubId;

      const root = document.createElement('div');
      root.className = 'mercato-club-marker-root';
      L.DomEvent.disableClickPropagation(root);

      const button = document.createElement('button');
      button.type = 'button';
      button.className = isSelected
        ? 'mercato-club-pin mercato-club-pin--active'
        : 'mercato-club-pin';
      button.setAttribute('aria-label', `${club.name} (${club.city})`);
      button.setAttribute('aria-pressed', String(isSelected));

      const img = document.createElement('img');
      img.src = `https://tmssl.akamaized.net/images/wappen/head/${club.club_id}.png`;
      img.alt = '';
      img.loading = 'lazy';
      img.decoding = 'async';
      img.onerror = () => {
        if (img.parentNode === button) {
          button.removeChild(img);
          const fallback = document.createElement('span');
          fallback.className = 'mercato-club-monogram';
          fallback.textContent = getClubMonogram(club.name);
          button.appendChild(fallback);
        }
      };
      button.appendChild(img);

      button.addEventListener('click', (event) => {
        event.stopPropagation();
        onSelectClubRef.current(club);

        if (hasMeasurableLayout(containerRef.current)) {
          try {
            map.flyTo(coords, Math.max(map.getZoom(), 6), { duration: 0.65 });
          } catch {
            // Ignore animation errors in headless/zero-size environments
          }
        }
      });

      root.appendChild(button);

      if (isSelected) {
        const pill = document.createElement('span');
        pill.className = 'mercato-club-label-pill';
        pill.textContent = club.shortName;
        root.appendChild(pill);
      }

      const icon = L.divIcon({
        html: root,
        className: 'mercato-club-div-icon',
        iconSize: [44, 44],
        iconAnchor: [22, 22],
      });

      const marker = L.marker(coords, {
        icon,
        zIndexOffset: isSelected ? 1000 : 100,
        keyboard: false,
      });

      marker.bindTooltip(`${club.name} · ${club.city}`, {
        direction: 'top',
        offset: [0, -22],
        className: 'mercato-map-tooltip',
      });

      marker.addTo(markersLayer);
    }
  }, [clubs, markerPositions, selectedClubId]);

  // Reframe map smoothly when active league changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!hasMountedLeagueEffectRef.current) {
      hasMountedLeagueEffectRef.current = true;
      return;
    }

    if (!hasMeasurableLayout(containerRef.current)) return;

    try {
      if (activeLeague === 'ALL') {
        map.flyTo(EUROPE_CENTER, EUROPE_ZOOM, { duration: 0.65 });
      } else if (clubs.length > 0) {
        const bounds = L.latLngBounds(
          clubs.map((club) => markerPositions.get(club.club_id) ?? [club.lat, club.lng]),
        );
        map.fitBounds(bounds, {
          padding: [52, 52],
          maxZoom: 7,
          animate: true,
        });
      }
    } catch {
      // Safe fallback in test/unmeasured DOM environments
    }
  }, [activeLeague, clubs, markerPositions]);

  const handleResetView = useCallback(() => {
    const map = mapRef.current;
    if (!map || !hasMeasurableLayout(containerRef.current)) return;
    try {
      map.flyTo(EUROPE_CENTER, EUROPE_ZOOM, { duration: 0.65 });
    } catch {
      // Ignore if map layout is unmeasured
    }
  }, []);

  return (
    <div
      className="mercato-leaflet-wrapper relative w-full h-[460px] sm:h-[540px] xl:h-[620px] rounded-[24px] overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/55 select-none"
      role="region"
      aria-label={t('europeMap.mapAriaLabel')}
    >
      <div ref={containerRef} className="h-full w-full" />

      <div className="pointer-events-none absolute top-3.5 left-3.5 z-[400] flex items-center gap-2">
        <div className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)]/92 backdrop-blur-md px-3 py-1.5 shadow-sm">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-[11px] font-semibold text-[var(--text-primary)]">
            {clubs.length} {t('europeMap.clubsPlotted')}
          </span>
          {activeLeague !== 'ALL' && (
            <span className="text-[11px] font-medium text-[var(--text-muted)]">
              · {getCompetitionLabel(activeLeague)}
            </span>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={handleResetView}
        aria-label={t('europeMap.resetView')}
        title={t('europeMap.resetView')}
        className="absolute top-3.5 right-3.5 z-[400] inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)]/92 backdrop-blur-md px-3 py-1.5 text-[11px] font-semibold text-[var(--text-primary)] shadow-sm transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] cursor-pointer"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">{t('europeMap.resetView')}</span>
      </button>
    </div>
  );
}
