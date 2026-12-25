import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, TextInput } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Slider from '@react-native-community/slider';
import { MaterialIcons } from '@expo/vector-icons';
import Colors from '../../constants/Colors';
import { useAppContext } from '../../src/context/AppContext';

const C = Colors.light;

export default function ReportScreen() {
  const insets = useSafeAreaInsets();
  const { sensors, setSensors, ratings, addRating } = useAppContext();

  const [feedbackVal, setFeedbackVal] = useState(0);
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
  const [commentText, setCommentText] = useState('');
  
  const [feedData, setFeedData] = useState([
    { id: 1, initial: 'MK', name: 'Mert K.', time: '2 mins ago', text: 'Queue is moving very slow today. Reported 80% full.', val: 80 },
    { id: 2, initial: 'EZ', name: 'Elif Z.', time: '15 mins ago', text: 'There are plenty of empty seats! Reported 10% full.', val: 10 },
  ]);

  const avgRating = ratings.count > 0 ? (ratings.totalScore / ratings.count) : 0;

  const handleFeedbackSubmit = () => {
    const estimatedPeople = Math.round((feedbackVal / 100) * 60);
    setSensors({ ...sensors, feedback: estimatedPeople });
    setFeedbackSubmitted(true);
    setTimeout(() => setFeedbackSubmitted(false), 3000);

    if (commentText.trim()) {
      setFeedData([
        { id: Date.now(), initial: 'DU', name: 'Demo User', time: 'Just now', text: `${commentText.trim()} (Reported ${Math.round(feedbackVal)}% full)`, val: Math.round(feedbackVal) },
        ...feedData,
      ]);
    }
    
    setFeedbackVal(0);
    setCommentText('');

    if (estimatedPeople > sensors.camera + 15 && estimatedPeople > sensors.sensor + 15) {
      Alert.alert('⚠️ Sudden Increase', 'A sudden queue increase was detected from your feedback!');
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 32 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <Text style={styles.headerTitle}>Report</Text>
        <Text style={styles.headerSub}>Help us improve LumiQ by submitting live queue sizes or rating the app.</Text>
      </View>

      {/* ── Report Queue ── */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Crowd Feedback</Text>
        <View style={styles.card}>
          <Text style={styles.cardDesc}>
            How crowded is the shuttle queue right now?
          </Text>
          <View style={styles.sliderWrap}>
            <Text style={styles.sliderVal}>{Math.round(feedbackVal)}%</Text>
            <Slider
              style={{ width: '100%', height: 44 }}
              minimumValue={0}
              maximumValue={100}
              value={feedbackVal}
              onValueChange={setFeedbackVal}
              minimumTrackTintColor={C.accent}
              maximumTrackTintColor={C.border}
              thumbTintColor={C.primary}
            />
            <View style={styles.sliderLabels}>
              <Text style={styles.sliderLabelText}>Empty</Text>
              <Text style={styles.sliderLabelText}>Packed</Text>
            </View>
          </View>

          <Text style={styles.commentLabel}>Add a comment (optional)</Text>
          <TextInput
            style={styles.textInput}
            placeholder="e.g. The bus is running late..."
            placeholderTextColor={C.muted}
            value={commentText}
            onChangeText={setCommentText}
            multiline
            numberOfLines={2}
          />

          <TouchableOpacity style={styles.submitBtn} onPress={handleFeedbackSubmit} activeOpacity={0.8}>
            <MaterialIcons name="send" size={18} color="#FFF" />
            <Text style={styles.submitBtnText}>Submit Report</Text>
          </TouchableOpacity>
          {feedbackSubmitted && (
            <Text style={styles.successMsg}>✓ Thank you! Report shared.</Text>
          )}
        </View>
      </View>

      {/* ── Rating ── */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Rate LumiQ</Text>
        <View style={styles.card}>
          <View style={styles.starsRow}>
            {[1, 2, 3, 4, 5].map(i => (
              <TouchableOpacity key={i} onPress={() => addRating(i)} activeOpacity={0.7}>
                <MaterialIcons
                  name="star"
                  size={42}
                  color={i <= Math.round(avgRating) ? '#F59E0B' : C.border}
                />
              </TouchableOpacity>
            ))}
          </View>
          <Text style={styles.ratingText}>
            {avgRating.toFixed(1)}/5 · {ratings.count} reviews
          </Text>
        </View>
      </View>

      {/* ── Community Feed ── */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Live Community Reports</Text>
        {feedData.map(item => (
          <View key={item.id} style={styles.feedCard}>
            <View style={styles.feedAvatar}>
              <Text style={styles.feedAvatarText}>{item.initial}</Text>
            </View>
            <View style={styles.feedContent}>
              <View style={styles.feedHeaderRow}>
                <Text style={styles.feedName}>{item.name}</Text>
                <Text style={styles.feedTime}>{item.time}</Text>
              </View>
              <Text style={styles.feedText}>{item.text}</Text>
            </View>
          </View>
        ))}
      </View>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background },
  header: {
    paddingHorizontal: 24,
    paddingBottom: 20,
    backgroundColor: C.background,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: C.primary,
  },
  headerSub: {
    fontSize: 14,
    color: C.muted,
    marginTop: 4,
    lineHeight: 20,
  },
  section: {
    marginTop: 8,
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: C.primary,
    marginBottom: 12,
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
  cardDesc: {
    fontSize: 14,
    color: C.muted,
    marginBottom: 12,
    lineHeight: 20,
  },
  sliderWrap: {
    marginTop: 8,
  },
  sliderVal: {
    fontSize: 32,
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
    fontSize: 12,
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
    marginTop: 20,
  },
  submitBtnText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },
  successMsg: {
    color: C.densityVLow,
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 12,
  },
  starsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 12,
  },
  ratingText: {
    textAlign: 'center',
    fontSize: 14,
    color: C.muted,
    fontWeight: '500',
  },
  commentLabel: {
    fontSize: 14,
    color: C.muted,
    marginTop: 20,
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 12,
    padding: 12,
    fontSize: 14,
    color: C.text,
    textAlignVertical: 'top',
    minHeight: 60,
  },
  feedCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: C.border,
    flexDirection: 'row',
    gap: 12,
  },
  feedAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: C.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  feedAvatarText: {
    fontSize: 14,
    fontWeight: '700',
    color: C.primary,
  },
  feedContent: {
    flex: 1,
  },
  feedHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  feedName: {
    fontSize: 14,
    fontWeight: '700',
    color: C.primary,
  },
  feedTime: {
    fontSize: 12,
    color: C.muted,
  },
  feedText: {
    fontSize: 13,
    color: C.text,
    lineHeight: 18,
  },
});
