
import React, { useEffect, useRef } from 'react';
import { OilRig } from '../types';

// Assuming Leaflet is loaded from CDN, declare its global variable
declare var L: any;

interface OilRigMapProps {
    rigs: OilRig[];
    monitoringZone: [number, number];
}

const OilRigMap: React.FC<OilRigMapProps> = ({ rigs, monitoringZone }) => {
    const mapContainerRef = useRef<HTMLDivElement>(null);
    const mapInstanceRef = useRef<any>(null);

    useEffect(() => {
        if (!mapContainerRef.current || mapInstanceRef.current) {
            return;
        }

        // Custom Leaflet Marker Icon (Simple blue circle)
        const RigIcon = L.divIcon({
            className: 'custom-rig-icon',
            html: `<div></div>`,
            iconSize: [16, 16],
            iconAnchor: [8, 8]
        });

        // Set up the map centered on the Atlantic Ocean for global view
        const map = L.map(mapContainerRef.current, {
            worldCopyJump: true,
            minZoom: 2,
        }).setView([30, 0], 3);
        mapInstanceRef.current = map;

        // Add the tile layer (OpenStreetMap)
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="http://osm.org/copyright">OpenStreetMap</a> contributors'
        }).addTo(map);

        // Add rig markers
        rigs.forEach(rig => {
            const isRealGOM = rig.name.startsWith("GOM");
            const rigPopupContent = isRealGOM
                ? `<b>${rig.name}</b><br>Source: MMS 3060.pdf (Real Location)`
                : `<b>${rig.name}</b><br>Source: Simulated Location`;

            L.marker([rig.lat, rig.lon], { icon: RigIcon })
                .addTo(map)
                .bindPopup(rigPopupContent);
        });

        // Highlight the Monitoring Zone with a circle marker
        L.circleMarker(monitoringZone, {
            radius: 10,
            color: '#EF4444', // Red
            fillColor: '#EF4444',
            fillOpacity: 0.8,
        }).addTo(map)
            .bindPopup('<b>Operational Monitoring Zone</b><br>Real-time weather data displayed above.');

        // Re-center map after a brief delay to ensure tiles load correctly
        setTimeout(() => {
            map.invalidateSize();
        }, 400);

        return () => {
            if (mapInstanceRef.current) {
                mapInstanceRef.current.remove();
                mapInstanceRef.current = null;
            }
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [rigs, monitoringZone]);

    return <div ref={mapContainerRef} style={{ height: '500px', width: '100%' }}></div>;
};

export default OilRigMap;
