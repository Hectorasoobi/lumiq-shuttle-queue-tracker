import React, { useState } from 'react';
import { View, Text, TextInput, ScrollView, StyleSheet, Pressable, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Slider from '@react-native-community/slider';
import Colors from '../../constants/Colors';
import { useAppContext } from '../../src/context/AppContext';

const c = Colors.light;

export default function AdminScreen() {
  const insets = useSafeAreaInsets();
  const { sensors, setSensors, estimatedQueue, confidenceScore, addHistoricData } = useAppContext();

  /* ── Form state ─────────────────────────── */
  const [stop, setStop] = useState('');
  const [day, setDay] = useState('');
  const [time, setTime] = useState('');
  const [avg, setAvg] = useState('');

  const handleSubmit = () => {
    const avgNum = parseInt(avg, 10);
    if (!stop.trim() || !day.trim() || !time.trim() || isNaN(avgNum)) {
      Alert.alert('Missing Fields', 'Please fill in all fields with valid values.');
      return;
    }
    addHistoricData({ stop: stop.trim(), day: day.trim(), time: time.trim(), avg: avgNum });
    Alert.alert('Success', 'Historic data entry has been added.');
    setStop('');
    setDay('');
    setTime('');
    setAvg('');
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={[styles.contentContainer, { paddingTop: insets.top + 20 }]} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Admin Panel</Text>
        <Text style={styles.headerSubtitle}>Override sensor values and manage historic data entries.</Text>
      </View>

      {/* ────── Card 1: Sensor Override ────── */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Sensor Override</Text>

        {/* Camera slider */}
        <View style={styles.sliderGroup}>
          <View style={styles.sliderLabelRow}>
            <Text style={styles.sliderLabel}>Camera</Text>
            <Text style={styles.sliderValue}>{sensors.camera}</Text>
          </View>
          <Slider
            style={styles.slider}
            minimumValue={0}
            maximumValue={80}
            step={1}
            value={sensors.camera}
            onValueChange={(val: number) => setSensors({ ...sensors, camera: val })}
            minimumTrackTintColor={c.accent}
            maximumTrackTintColor={c.border}
            thumbTintColor={c.accent}
          />
          <View style={styles.sliderRange}>
            <Text style={styles.rangeText}>0</Text>
            <Text style={styles.rangeText}>80</Text>
          </View>
        </View>

        {/* Sensor slider */}
        <View style={styles.sliderGroup}>
          <View style={styles.sliderLabelRow}>
            <Text style={styles.sliderLabel}>Sensor</Text>
            <Text style={styles.sliderValue}>{sensors.sensor}</Text>
          </View>
          <Slider
            style={styles.slider}
            minimumValue={0}
            maximumValue={80}
            step={1}
            value={sensors.sensor}
            onValueChange={(val: number) => setSensors({ ...sensors, sensor: val })}
            minimumTrackTintColor={c.accent}
            maximumTrackTintColor={c.border}
            thumbTintColor={c.accent}
          />
          <View style={styles.sliderRange}>
            <Text style={styles.rangeText}>0</Text>
            <Text style={styles.rangeText}>80</Text>
          </View>
        </View>

        {/* Results box */}
        <View style={styles.resultsBox}>
          <View style={styles.resultItem}>
            <Text style={styles.resultLabel}>Live Weighted Queue</Text>
            <Text style={styles.resultValue}>{estimatedQueue}</Text>
          </View>
          <View style={styles.resultDivider} />
          <View style={styles.resultItem}>
            <Text style={styles.resultLabel}>Live Confidence</Text>
            <Text style={styles.resultValue}>{confidenceScore}%</Text>
          </View>
        </View>
      </View>

      {/* ────── Card 2: Add Historic Data ──── */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Add Historic Data</Text>

        <View style={styles.formGroup}>
          <Text style={styles.inputLabel}>Stop Name</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Main Campus Gate"
            placeholderTextColor={c.muted}
            value={stop}
            onChangeText={setStop}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.inputLabel}>Day Type</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Weekday"
            placeholderTextColor={c.muted}
            value={day}
            onChangeText={setDay}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.inputLabel}>Time Range</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. 08:00 - 10:00"
            placeholderTextColor={c.muted}
            value={time}
            onChangeText={setTime}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.inputLabel}>Average Queue Count</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. 35"
            placeholderTextColor={c.muted}
            keyboardType="numeric"
            value={avg}
            onChangeText={setAvg}
          />
        </View>

        <Pressable
          style={({ pressed }) => [styles.submitButton, pressed && styles.submitButtonPressed]}
          onPress={handleSubmit}
        >
          <Text style={styles.submitButtonText}>Add Entry</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: c.background,
  },
  contentContainer: {
    padding: 20,
    paddingBottom: 40,
  },

  /* ── Header ────────────────────────────── */
  header: {
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: c.primary,
    letterSpacing: -0.4,
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: c.muted,
    fontWeight: '400',
  },

  /* ── Card ───────────────────────────────── */
  card: {
    backgroundColor: c.card,
    borderRadius: 16,
    padding: 24,
    marginBottom: 24,
    borderTopWidth: 3,
    borderTopColor: c.accent,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: c.text,
    marginBottom: 20,
  },

  /* ── Slider group ──────────────────────── */
  sliderGroup: {
    marginBottom: 20,
  },
  sliderLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sliderLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: c.text,
  },
  sliderValue: {
    fontSize: 16,
    fontWeight: '700',
    color: c.accent,
  },
  slider: {
    width: '100%',
    height: 40,
  },
  sliderRange: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: -4,
  },
  rangeText: {
    fontSize: 11,
    color: c.muted,
    fontWeight: '500',
  },

  /* ── Results box ───────────────────────── */
  resultsBox: {
    backgroundColor: c.background,
    borderRadius: 12,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  resultItem: {
    flex: 1,
    alignItems: 'center',
  },
  resultLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: c.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  resultValue: {
    fontSize: 28,
    fontWeight: '800',
    color: c.primary,
  },
  resultDivider: {
    width: 1,
    height: 40,
    backgroundColor: c.border,
    marginHorizontal: 12,
  },

  /* ── Form ───────────────────────────────── */
  formGroup: {
    marginBottom: 18,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: c.text,
    marginBottom: 8,
  },
  input: {
    backgroundColor: c.background,
    borderWidth: 1,
    borderColor: c.border,
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    color: c.text,
  },

  /* ── Submit button ─────────────────────── */
  submitButton: {
    backgroundColor: c.primary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 6,
  },
  submitButtonPressed: {
    backgroundColor: c.primaryLight,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});
