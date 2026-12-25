import React from 'react';
import MapView, { Marker } from 'react-native-maps';
import Colors from '../constants/Colors';

const C = Colors.light;

interface CampusMapProps {
  stops: any[];
  currentStop: string;
}

export default function CampusMap({ stops, currentStop }: CampusMapProps) {
  return (
    <MapView
      style={{ width: '100%', height: '100%' }}
      mapType="satellite"
      initialRegion={{
        latitude: 41.050,
        longitude: 29.200,
        latitudeDelta: 0.5,
        longitudeDelta: 0.5,
      }}
    >
      {/* Şile Campus Marker */}
      <Marker coordinate={{ latitude: 41.173, longitude: 29.561 }} title="Şile Campus" pinColor={C.accent} />
      {/* Route Markers */}
      {stops.map(s => (
        <Marker key={s.id} coordinate={s.coords} title={s.title} pinColor={C.primary} />
      ))}
    </MapView>
  );
}
