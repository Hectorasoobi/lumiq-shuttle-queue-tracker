import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import Colors from '../../constants/Colors';
import { useAppContext } from '../../src/context/AppContext';
import CampusMap from '../../components/CampusMap';

const C = Colors.light;

const STOPS = [
  { 
    id: 'Çekmeköy Metrogarden - Şile', 
    title: 'Çekmeköy Metrogarden', 
    desc: 'Direct route between Metrogarden and Şile Campus with no intermediate stops.', 
    icon: 'subway' as const,
    coords: { latitude: 41.018, longitude: 29.176 }
  },
  { 
    id: 'Kadıköy - Şile', 
    title: 'Kadıköy Route', 
    desc: 'Kadıköy Rıhtım Deniz Hotel → Sahrayıcedit Atatürk St Starbucks → Campus.', 
    icon: 'directions-boat' as const,
    coords: { latitude: 40.990, longitude: 29.025 }
  },
  { 
    id: 'Maslak - Şile', 
    title: 'Maslak Route', 
    desc: 'Maslak Campus → 4. Levent Metro → Kavacık Bridge → Campus.', 
    icon: 'business' as const,
    coords: { latitude: 41.112, longitude: 29.020 }
  },
  { 
    id: 'Pendik - Şile', 
    title: 'Pendik Route', 
    desc: 'YHT Station → Pendik Bridge → Kurtköy Metro → Mustafa Karuşağı Primary.', 
    icon: 'train' as const,
    coords: { latitude: 40.878, longitude: 29.232 }
  },
];

export default function MapsScreen() {
  const insets = useSafeAreaInsets();
  const { currentStop, setCurrentStop, setSensors } = useAppContext();

  const handleStopSelect = (stopId: string) => {
    setCurrentStop(stopId);
    // Simulate new live density
    setSensors({
      camera: Math.floor(Math.random() * 40) + 5,
      sensor: Math.floor(Math.random() * 40) + 5,
      feedback: Math.floor(Math.random() * 40) + 5
    });
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      
      {/* ── Satellite Map Header ── */}
      <View style={styles.mapWrap}>
        <CampusMap stops={STOPS} currentStop={currentStop} />
      </View>

      {/* ── Stop Selection List ── */}
      <ScrollView 
        style={styles.listContainer} 
        contentContainerStyle={{ paddingBottom: 40, paddingTop: 20 }} 
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.listHeader}>Select a Route</Text>
        <View style={styles.mapListInner}>
          {STOPS.map((stop, index) => {
            const isActive = currentStop === stop.id;
            return (
              <View key={stop.id} style={styles.stopRow}>
                {/* Line & Dot */}
                <View style={styles.lineColumn}>
                  <View style={[styles.dot, isActive && styles.dotActive]}>
                    {isActive && <View style={styles.innerDot} />}
                  </View>
                  {index !== STOPS.length - 1 && <View style={styles.lineSegment} />}
                </View>

                {/* Card */}
                <TouchableOpacity
                  style={[styles.stopCard, isActive && styles.stopCardActive]}
                  onPress={() => handleStopSelect(stop.id)}
                  activeOpacity={0.8}
                >
                  <View style={[styles.iconBox, isActive && styles.iconBoxActive]}>
                    <MaterialIcons name={stop.icon} size={24} color={isActive ? '#FFF' : C.primary} />
                  </View>
                  <View style={styles.cardContent}>
                    <Text style={[styles.stopTitle, isActive && styles.stopTitleActive]}>{stop.title}</Text>
                    <Text style={styles.stopDesc} numberOfLines={2}>{stop.desc}</Text>
                  </View>
                  {isActive && (
                    <View style={styles.activeBadge}>
                      <Text style={styles.activeBadgeText}>Live</Text>
                    </View>
                  )}
                </TouchableOpacity>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background },
  mapWrap: {
    height: 250,
    width: '100%',
    backgroundColor: '#CCC',
    position: 'relative',
  },
  overlayTitle: {
    position: 'absolute',
    top: 16,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(255,255,255,0.9)',
    padding: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: C.primary,
  },
  headerSub: {
    fontSize: 13,
    color: C.muted,
    marginTop: 2,
  },
  listContainer: {
    flex: 1,
    backgroundColor: C.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 5,
  },
  listHeader: {
    paddingHorizontal: 24,
    fontSize: 16,
    fontWeight: '700',
    color: C.primary,
    marginBottom: 16,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  mapListInner: {
    paddingHorizontal: 24,
  },
  stopRow: {
    flexDirection: 'row',
  },
  lineColumn: {
    width: 30,
    alignItems: 'center',
    marginRight: 16,
  },
  dot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FFF',
    borderWidth: 4,
    borderColor: C.border,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
    marginTop: 20,
  },
  dotActive: {
    borderColor: C.primary,
  },
  innerDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: C.primary,
  },
  lineSegment: {
    width: 3,
    backgroundColor: C.border,
    flex: 1,
    marginTop: -4,
    marginBottom: -24,
    zIndex: 1,
  },
  stopCard: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: 'transparent',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  stopCardActive: {
    borderColor: C.primary,
    backgroundColor: C.accentLight,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: C.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  iconBoxActive: {
    backgroundColor: C.primary,
  },
  cardContent: {
    flex: 1,
    justifyContent: 'center',
  },
  stopTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: C.text,
    marginBottom: 4,
  },
  stopTitleActive: {
    color: C.primary,
  },
  stopDesc: {
    fontSize: 12,
    color: C.muted,
    lineHeight: 16,
  },
  activeBadge: {
    position: 'absolute',
    top: -10,
    right: 16,
    backgroundColor: C.densityVHigh, // Red for live
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  activeBadgeText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
});
