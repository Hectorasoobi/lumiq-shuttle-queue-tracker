import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Platform, Alert, Switch, Modal
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Slider from '@react-native-community/slider';
import { MaterialIcons } from '@expo/vector-icons';
import Colors from '../../constants/Colors';
import { useAppContext } from '../../src/context/AppContext';

const C = Colors.light;

const getDensity = (num: number) => {
  if (num <= 5) return { label: 'Very Low', color: '#22543D', bg: '#C6F6D5', icon: 'sentiment-very-satisfied' as const };
  if (num <= 15) return { label: 'Low', color: '#065F46', bg: '#D1FAE5', icon: 'sentiment-satisfied' as const };
  if (num <= 30) return { label: 'Medium', color: '#744210', bg: '#FEFCBF', icon: 'sentiment-neutral' as const };
  if (num <= 50) return { label: 'High', color: '#7B341E', bg: '#FEEBC8', icon: 'sentiment-dissatisfied' as const };
  return { label: 'Very High', color: '#742A2A', bg: '#FED7D7', icon: 'sentiment-very-dissatisfied' as const };
};

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const {
    estimatedQueue, confidenceScore, shuttleCapacity,
    sensors, setSensors, ratings, addRating, currentStop
  } = useAppContext();

  const [alertsEnabled, setAlertsEnabled] = useState(false);
  const [settingsVisible, setSettingsVisible] = useState(false);

  const SCHEDULES: Record<string, string[]> = {
    'Çekmeköy Metrogarden - Şile': ['07:00', '07:10', '07:15', '07:20', '07:30', '09:30', '12:30', '17:00'],
    'Kadıköy - Şile': ['07:00', '15:30', '19:30', '21:30'],
    'Maslak - Şile': ['07:00', '17:45'],
    'Pendik - Şile': ['07:00', '17:45'],
  };
  const times = SCHEDULES[currentStop] || ['07:00', '08:00'];
  const nextTime = times[0];

  const [feedbackVal, setFeedbackVal] = useState(0);
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);

  const density = getDensity(estimatedQueue);
  const seatsAvail = Math.max(0, shuttleCapacity - estimatedQueue);
  const capacityPct = Math.min(100, (estimatedQueue / shuttleCapacity) * 100);
  const avgRating = ratings.count > 0 ? (ratings.totalScore / ratings.count) : 0;

  const handleFeedbackSubmit = () => {
    const estimatedPeople = Math.round((feedbackVal / 100) * 60);
    setSensors({ ...sensors, feedback: estimatedPeople });
    setFeedbackSubmitted(true);
    setTimeout(() => setFeedbackSubmitted(false), 3000);

    if (estimatedPeople > sensors.camera + 15 && estimatedPeople > sensors.sensor + 15) {
      Alert.alert('⚠️ Sudden Increase', 'A sudden queue increase was detected from your feedback!');
    }
  };

  return (
    <>
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 32 }}
      showsVerticalScrollIndicator={false}
    >
      {/* ── Hero Header ── */}
      <View style={[styles.hero, { paddingTop: insets.top + 16 }]}>
        <View style={styles.heroTop}>
          <View>
            <Text style={styles.heroLabel}>LumiQ</Text>
            <Text style={styles.heroTitle}>{currentStop.split('-')[0].trim()}</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
            <View style={styles.liveChip}>
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>Live</Text>
            </View>
            <TouchableOpacity onPress={() => setSettingsVisible(true)}>
              <View style={styles.avatar}>
                <MaterialIcons name="person" size={24} color={C.primary} />
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* Weather Widget */}
        <View style={styles.weatherCard}>
          <MaterialIcons name="cloud" size={24} color="#FFF" />
          <View style={styles.weatherText}>
            <Text style={styles.weatherTemp}>14°C Şile</Text>
            <Text style={styles.weatherNote}>Cloudy - Expect longer queues.</Text>
          </View>
        </View>

        {/* Big Queue Number & Alerts */}
        <View style={styles.queueHero}>
          <Text style={styles.queueNumber}>{estimatedQueue}</Text>
          <Text style={styles.queueUnit}>people in queue</Text>
          
          <View style={styles.alertToggle}>
            <MaterialIcons name={alertsEnabled ? "notifications-active" : "notifications-none"} size={20} color={alertsEnabled ? C.accent : "rgba(255,255,255,0.6)"} />
            <Text style={[styles.alertText, alertsEnabled && { color: C.accent }]}>Alert Me</Text>
            <Switch
              value={alertsEnabled}
              onValueChange={(val) => {
                setAlertsEnabled(val);
                if(val) Alert.alert("Alerts Set", "We will notify you when the queue density changes!");
              }}
              trackColor={{ false: 'rgba(255,255,255,0.2)', true: 'rgba(255,255,255,0.4)' }}
              thumbColor={alertsEnabled ? C.accent : '#f4f3f4'}
              style={{ transform: [{ scaleX: 0.8 }, { scaleY: 0.8 }], marginLeft: 4 }}
            />
          </View>
        </View>

        {/* Density Badge */}
        <View style={[styles.densityPill, { backgroundColor: 'rgba(255,255,255,0.15)' }]}>
          <MaterialIcons name={density.icon} size={18} color="#FFF" />
          <Text style={styles.densityPillText}>{density.label} Density</Text>
        </View>
      </View>

      {/* ── Quick Stats Row ── */}
      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <MaterialIcons name="event-seat" size={22} color={C.accent} />
          <Text style={styles.statVal}>{seatsAvail}</Text>
          <Text style={styles.statLabel}>Seats Left</Text>
        </View>
        <View style={[styles.statBox, styles.statBoxMiddle]}>
          <MaterialIcons name="verified" size={22} color={C.accent} />
          <Text style={styles.statVal}>{confidenceScore}%</Text>
          <Text style={styles.statLabel}>Confidence</Text>
        </View>
        <View style={styles.statBox}>
          <MaterialIcons name="schedule" size={22} color={C.accent} />
          <Text style={styles.statVal}>{nextTime}</Text>
          <Text style={styles.statLabel}>Next Shuttle</Text>
        </View>
      </View>

      {/* ── Capacity Bar ── */}
      <View style={styles.section}>
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Shuttle Capacity</Text>
            <Text style={styles.cardSubVal}>{estimatedQueue}/{shuttleCapacity}</Text>
          </View>
          <View style={styles.capacityTrack}>
            <View
              style={[
                styles.capacityFill,
                {
                  width: `${capacityPct}%`,
                  backgroundColor: capacityPct > 80 ? C.densityVHigh : capacityPct > 50 ? C.densityHigh : C.accent,
                },
              ]}
            />
          </View>
          <View style={styles.capacityLabels}>
            <Text style={styles.capLabel}>0</Text>
            <Text style={styles.capLabel}>20</Text>
            <Text style={styles.capLabel}>40</Text>
          </View>
        </View>
      </View>

      {/* ── Data Sources Quick View ── */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Data Sources</Text>
        <View style={styles.sourcesRow}>
          <View style={styles.sourceChip}>
            <MaterialIcons name="videocam" size={18} color={C.primary} />
            <View>
              <Text style={styles.sourceVal}>{sensors.camera}</Text>
              <Text style={styles.sourceLabel}>Camera</Text>
            </View>
          </View>
          <View style={styles.sourceChip}>
            <MaterialIcons name="sensors" size={18} color={C.muted} />
            <View>
              <Text style={styles.sourceVal}>{sensors.sensor}</Text>
              <Text style={styles.sourceLabel}>Sensor</Text>
            </View>
          </View>
          <View style={styles.sourceChip}>
            <MaterialIcons name="group" size={18} color={C.accent} />
            <View>
              <Text style={styles.sourceVal}>{sensors.feedback}</Text>
              <Text style={styles.sourceLabel}>Feedback</Text>
            </View>
          </View>
        </View>
      </View>

      {/* ── Live Timetables ── */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Today's Departures</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
          {times.map((t, i) => {
            const traffic = i === 0 ? 'Moderate 🚦' : 'Light 🟢';
            const etaMins = i === 0 ? 45 : 40;
            return (
              <View key={i} style={[styles.timeCard, i === 0 && styles.timeCardNext]}>
                {i === 0 && <Text style={styles.timeNextLabel}>Next</Text>}
                <Text style={[styles.timeText, i === 0 && styles.timeTextNext]}>{t}</Text>
                
                {/* Dynamic ETA UI */}
                <View style={styles.etaBox}>
                  <Text style={[styles.etaText, i === 0 && styles.etaTextNext]}>ETA: {etaMins} mins</Text>
                  <Text style={styles.trafficText}>Traffic: {traffic}</Text>
                </View>
              </View>
            );
          })}
        </ScrollView>
      </View>

    </ScrollView>

    {/* ── Settings Modal ── */}
    <Modal visible={settingsVisible} animationType="slide" transparent>
      <View style={styles.modalBg}>
        <View style={styles.modalSheet}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Profile & Settings</Text>
            <TouchableOpacity onPress={() => setSettingsVisible(false)}>
              <MaterialIcons name="close" size={24} color={C.muted} />
            </TouchableOpacity>
          </View>

          <View style={styles.profileSection}>
            <View style={[styles.avatar, { width: 64, height: 64, borderRadius: 32, marginBottom: 12 }]}>
              <MaterialIcons name="person" size={40} color={C.primary} />
            </View>
            <Text style={styles.profileName}>Demo User</Text>
            <Text style={styles.profilePoints}>🏆 1,250 LumiQ Points</Text>
          </View>

          <View style={styles.settingsList}>
            <View style={styles.settingItem}>
              <View style={styles.settingLeft}>
                <MaterialIcons name="dark-mode" size={22} color={C.primary} />
                <Text style={styles.settingText}>Dark Mode</Text>
              </View>
              <Switch value={false} trackColor={{ false: C.border }} thumbColor="#FFF" />
            </View>
            <View style={styles.settingItem}>
              <View style={styles.settingLeft}>
                <MaterialIcons name="notifications" size={22} color={C.primary} />
                <Text style={styles.settingText}>Push Notifications</Text>
              </View>
              <Switch value={true} trackColor={{ true: C.densityLow }} thumbColor="#FFF" />
            </View>
            <View style={styles.settingItem}>
              <View style={styles.settingLeft}>
                <MaterialIcons name="location-on" size={22} color={C.primary} />
                <Text style={styles.settingText}>Share Location Data</Text>
              </View>
              <Switch value={true} trackColor={{ true: C.densityLow }} thumbColor="#FFF" />
            </View>
          </View>

          <TouchableOpacity style={styles.signOutBtn} onPress={() => setSettingsVisible(false)}>
            <Text style={styles.signOutText}>Sign Out</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background },

  // ── Hero ──
  hero: {
    backgroundColor: C.primary,
    paddingHorizontal: 24,
    paddingBottom: 32,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  heroLabel: {
    color: C.accent,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  heroTitle: {
    color: '#FFF',
    fontSize: 22,
    fontWeight: '800',
    marginTop: 2,
  },
  liveChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#48BB78',
  },
  liveText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '700',
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  queueHero: {
    alignItems: 'center',
    marginBottom: 16,
  },
  queueNumber: {
    color: '#FFF',
    fontSize: 72,
    fontWeight: '800',
    lineHeight: 80,
  },
  queueUnit: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 14,
    fontWeight: '500',
    marginTop: 4,
  },
  densityPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  densityPillText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '700',
  },
  weatherCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    padding: 12,
    borderRadius: 16,
    marginBottom: 24,
    gap: 12,
  },
  weatherText: {
    flex: 1,
  },
  weatherTemp: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '700',
  },
  weatherNote: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
    marginTop: 2,
  },
  alertToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.15)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: 12,
    gap: 4,
  },
  alertText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 13,
    fontWeight: '600',
  },

  // ── Stats Row ──
  statsRow: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginTop: -20,
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 4,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 16,
    gap: 6,
  },
  statBoxMiddle: {
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: C.border,
  },
  statVal: {
    fontSize: 20,
    fontWeight: '800',
    color: C.primary,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: C.muted,
    textTransform: 'uppercase',
  },

  // ── Sections ──
  section: {
    marginTop: 24,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: C.primary,
    marginBottom: 12,
  },
  timeCard: {
    backgroundColor: '#FFF',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeCardNext: {
    borderColor: C.primary,
    backgroundColor: C.accentLight,
  },
  timeText: {
    fontSize: 16,
    fontWeight: '700',
    color: C.muted,
  },
  timeTextNext: {
    color: C.primary,
    fontSize: 18,
  },
  timeNextLabel: {
    color: C.primary,
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  etaBox: {
    marginTop: 8,
    alignItems: 'center',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: C.border,
    width: '100%',
  },
  etaText: {
    fontSize: 12,
    fontWeight: '700',
    color: C.muted,
  },
  etaTextNext: {
    color: C.primary,
  },
  trafficText: {
    fontSize: 10,
    fontWeight: '500',
    color: C.muted,
    marginTop: 2,
  },
  card: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: C.primary,
  },
  cardSubVal: {
    fontSize: 14,
    fontWeight: '700',
    color: C.muted,
  },
  cardDesc: {
    fontSize: 13,
    color: C.muted,
    marginBottom: 8,
    lineHeight: 20,
  },

  // ── Capacity ──
  capacityTrack: {
    height: 10,
    backgroundColor: C.border,
    borderRadius: 5,
    overflow: 'hidden',
  },
  capacityFill: {
    height: '100%',
    borderRadius: 5,
  },
  capacityLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  capLabel: {
    fontSize: 10,
    color: C.muted,
    fontWeight: '600',
  },

  // ── Sources ──
  sourcesRow: {
    flexDirection: 'row',
    gap: 12,
  },
  sourceChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFF',
    padding: 14,
    borderRadius: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  sourceVal: {
    fontSize: 18,
    fontWeight: '800',
    color: C.primary,
  },
  sourceLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: C.muted,
    textTransform: 'uppercase',
  },

  // ── Slider ──
  sliderWrap: {
    marginTop: 8,
  },
  sliderVal: {
    fontSize: 28,
    fontWeight: '800',
    color: C.primary,
    textAlign: 'center',
    marginBottom: 4,
  },
  sliderLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: -4,
  },
  sliderLabelText: {
    fontSize: 11,
    fontWeight: '600',
    color: C.muted,
  },
  submitBtn: {
    backgroundColor: C.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 16,
  },
  submitBtnText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '700',
  },
  successMsg: {
    color: C.densityVLow,
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 10,
  },

  // ── Rating ──
  starsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 10,
  },
  ratingText: {
    textAlign: 'center',
    fontSize: 13,
    color: C.muted,
    fontWeight: '500',
  },

  // ── Settings Modal ──
  modalBg: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    paddingBottom: 40,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: C.primary,
  },
  profileSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  profileName: {
    fontSize: 22,
    fontWeight: '800',
    color: C.primary,
  },
  profilePoints: {
    fontSize: 14,
    fontWeight: '700',
    color: C.densityMed,
    marginTop: 4,
  },
  settingsList: {
    backgroundColor: C.background,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 24,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  settingText: {
    fontSize: 15,
    fontWeight: '600',
    color: C.primary,
  },
  signOutBtn: {
    backgroundColor: '#FFF',
    borderWidth: 2,
    borderColor: C.densityVHigh,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  signOutText: {
    color: C.densityVHigh,
    fontSize: 16,
    fontWeight: '700',
  },
});
