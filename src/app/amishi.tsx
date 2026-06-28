import React, { useState, useMemo } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../hooks/useAuth';
import { useCollection } from '../hooks/useCollection';

const DEFAULT_HABITS = [
  { id: 'water', label: '💧 Drink 8 glasses of water', done: false },
  { id: 'reading', label: '📚 Read for 20 minutes', done: false },
  { id: 'homework', label: '📝 Complete homework', done: false },
  { id: 'walk', label: '🚶 Walk / Outdoor activity', done: false },
  { id: 'screen', label: '📵 Screen-free (1 hour)', done: false },
];

const MOODS = [
  { emoji: '😄', label: 'Great', value: 'great' },
  { emoji: '😊', label: 'Good', value: 'good' },
  { emoji: '😐', label: 'Okay', value: 'okay' },
  { emoji: '😔', label: 'Low', value: 'low' },
];

const SESSIONS_DATA = [
  { value: '2025-26', label: 'Nursery', offset: 0 },
  { value: '2026-27', label: 'PREP', offset: 1 },
  { value: '2027-28', label: '1st Standard', offset: 2 },
  { value: '2028-29', label: '2nd Standard', offset: 3 },
  { value: '2029-30', label: '3rd Standard', offset: 4 },
];

export default function AmishiScreen() {
  const { user, isAuthorized } = useAuth();
  const [activeSection, setActiveSection] = useState<'habits' | 'fees'>('habits');
  const [feesSession, setFeesSession] = useState('2026-27');

  // Habits states
  const todayStr = new Date().toISOString().slice(0, 10);
  const activities = useCollection('activities/amishi/daily', [], user, 'date', 'desc');
  const todayData = activities.items.find(i => i.date === todayStr) || { habits: DEFAULT_HABITS, mood: '', notes: '' };
  
  const [mood, setMood] = useState(todayData.mood || '');
  const [notes, setNotes] = useState(todayData.notes || '');

  // Fees state
  const feesCollectionPath = feesSession === '2026-27' ? 'activities/amishi/fees' : `activities/amishi/fees_${feesSession.replace('-', '_')}`;
  const fees = useCollection(feesCollectionPath, [], user, 'id', 'asc');

  const currentSessionConfig = SESSIONS_DATA.find(s => s.value === feesSession) || SESSIONS_DATA[0];
  const offset = currentSessionConfig.offset;
  const baseMonthly = 10750;
  const monthlyInc = 1000;
  const bimonthlyFee = (baseMonthly + (offset * monthlyInc)) * 2;
  const miscFee = offset === 0 ? 6000 : 6600;

  const CYCLES = [
    { id: 'cycle_6', feeHead: 'Education Fee (APR-MAY)', amount: bimonthlyFee },
    { id: 'misc', feeHead: 'Annual Miscellaneous Charge', amount: miscFee },
    { id: 'cycle_1', feeHead: 'Education Fee (JUN-JUL)', amount: bimonthlyFee },
    { id: 'cycle_2', feeHead: 'Education Fee (AUG-SEP)', amount: bimonthlyFee },
    { id: 'cycle_3', feeHead: 'Education Fee (OCT-NOV)', amount: bimonthlyFee },
    { id: 'cycle_4', feeHead: 'Education Fee (DEC-JAN)', amount: bimonthlyFee },
    { id: 'cycle_5', feeHead: 'Education Fee (FEB-MAR)', amount: bimonthlyFee },
  ];

  const handleToggleHabit = async (habitId: string) => {
    if (!isAuthorized) {
      Alert.alert('Restricted', 'Only authorized users can edit habits.');
      return;
    }
    const updatedHabits = todayData.habits.map((h: any) =>
      h.id === habitId ? { ...h, done: !h.done } : h
    );
    try {
      const ref = activities.items.find(i => i.date === todayStr);
      if (ref) {
        await activities.update(ref.id, { habits: updatedHabits });
      } else {
        await activities.add({ date: todayStr, habits: updatedHabits, mood, notes });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveMoodAndNotes = async () => {
    if (!isAuthorized) {
      Alert.alert('Restricted', 'Sign in to save.');
      return;
    }
    try {
      const ref = activities.items.find(i => i.date === todayStr);
      if (ref) {
        await activities.update(ref.id, { mood, notes });
      } else {
        await activities.add({ date: todayStr, habits: todayData.habits, mood, notes });
      }
      Alert.alert('Saved', 'Daily logs updated.');
    } catch (err) {
      console.error(err);
    }
  };

  const handlePayFee = async (cycleId: string, isPaid: boolean) => {
    if (!isAuthorized) {
      Alert.alert('Restricted', 'Log in to update fee status.');
      return;
    }
    try {
      const feeItem = fees.items.find(f => f.id === cycleId);
      if (feeItem) {
        await fees.update(feeItem.id, {
          paid: isPaid,
          payDate: isPaid ? new Date().toISOString().slice(0, 10) : null,
          refNo: isPaid ? 'Mobile UPI' : null
        });
      } else {
        await fees.add({
          id: cycleId,
          paid: isPaid,
          payDate: isPaid ? new Date().toISOString().slice(0, 10) : null,
          refNo: isPaid ? 'Mobile UPI' : null
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Tab Header Selector */}
      <View style={styles.header}>
        <TouchableOpacity
          style={[styles.tabBtn, activeSection === 'habits' && styles.tabBtnActive]}
          onPress={() => setActiveSection('habits')}
        >
          <Text style={[styles.tabBtnText, activeSection === 'habits' && styles.tabBtnTextActive]}>🌟 Habits & Growth</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabBtn, activeSection === 'fees' && styles.tabBtnActive]}
          onPress={() => setActiveSection('fees')}
        >
          <Text style={[styles.tabBtnText, activeSection === 'fees' && styles.tabBtnTextActive]}>🎓 School Fees</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {activeSection === 'habits' ? (
          <>
            {/* Habits tracker card */}
            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>Daily Habits — Today</Text>
              {todayData.habits.map((habit: any) => (
                <TouchableOpacity
                  key={habit.id}
                  style={styles.habitRow}
                  onPress={() => handleToggleHabit(habit.id)}
                >
                  <View style={[styles.checkbox, habit.done && styles.checkboxChecked]}>
                    {habit.done && <Text style={styles.checkIcon}>✓</Text>}
                  </View>
                  <Text style={[styles.habitLabel, habit.done && styles.habitLabelDone]}>
                    {habit.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Mood selector */}
            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>How is Amishi's mood today? 🧸</Text>
              <View style={styles.moodGrid}>
                {MOODS.map(m => (
                  <TouchableOpacity
                    key={m.value}
                    style={[styles.moodBtn, mood === m.value && styles.moodBtnActive]}
                    onPress={() => setMood(m.value)}
                  >
                    <Text style={styles.moodEmoji}>{m.emoji}</Text>
                    <Text style={styles.moodLabel}>{m.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Notes & Save */}
            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>Remarks & Highlights</Text>
              <TextInput
                style={styles.textArea}
                multiline
                numberOfLines={3}
                placeholder="Write any achievements, milestones or updates..."
                value={notes}
                onChangeText={setNotes}
              />
              {isAuthorized && (
                <TouchableOpacity style={styles.saveBtn} onPress={handleSaveMoodAndNotes}>
                  <Text style={styles.saveBtnText}>Save Entry</Text>
                </TouchableOpacity>
              )}
            </View>
          </>
        ) : (
          <>
            {/* Session Selector */}
            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>Select Class / Standard</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.sessionSelector}>
                {SESSIONS_DATA.map(s => (
                  <TouchableOpacity
                    key={s.value}
                    style={[styles.sessionBtn, feesSession === s.value && styles.sessionBtnActive]}
                    onPress={() => setFeesSession(s.value)}
                  >
                    <Text style={[styles.sessionBtnText, feesSession === s.value && styles.sessionBtnTextActive]}>
                      {s.label} ({s.value})
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* Fees structure list */}
            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>Fees Payment Schedule</Text>
              {CYCLES.map(c => {
                const paidItem = fees.items.find(f => f.id === c.id);
                const isPaid = paidItem?.paid || false;

                return (
                  <View key={c.id} style={styles.feeCycleRow}>
                    <View style={styles.feeDetails}>
                      <Text style={styles.feeTitle}>{c.feeHead}</Text>
                      <Text style={styles.feeAmount}>₹{c.amount.toLocaleString('en-IN')}</Text>
                      {isPaid && paidItem?.payDate ? (
                        <Text style={styles.feeMeta}>Paid on {paidItem.payDate} • Ref: {paidItem.refNo}</Text>
                      ) : null}
                    </View>
                    <TouchableOpacity
                      style={[styles.payStatusBtn, isPaid ? styles.payStatusBtnPaid : styles.payStatusBtnUnpaid]}
                      onPress={() => handlePayFee(c.id, !isPaid)}
                    >
                      <Text style={styles.payStatusText}>{isPaid ? '🟢 Paid' : '🔴 Unpaid'}</Text>
                    </TouchableOpacity>
                  </View>
                );
              })}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4efe7',
  },
  header: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#fff',
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(61, 63, 52, 0.1)',
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#f4efe7',
  },
  tabBtnActive: {
    backgroundColor: '#196c6c',
  },
  tabBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1d2a24',
  },
  tabBtnTextActive: {
    color: '#fff',
  },
  scrollContent: {
    padding: 16,
    gap: 16,
  },
  sectionCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: 'rgba(61, 63, 52, 0.1)',
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#1d2a24',
    marginBottom: 4,
  },
  habitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f4efe7',
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#196c6c',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  checkboxChecked: {
    backgroundColor: '#196c6c',
  },
  checkIcon: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  habitLabel: {
    fontSize: 13,
    color: '#1d2a24',
    fontWeight: '500',
  },
  habitLabelDone: {
    textDecorationLine: 'line-through',
    color: '#7f857f',
  },
  moodGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  moodBtn: {
    alignItems: 'center',
    padding: 8,
    borderRadius: 8,
    flex: 1,
    backgroundColor: '#f4efe7',
    marginHorizontal: 2,
  },
  moodBtnActive: {
    backgroundColor: '#e3efe5',
    borderWidth: 1.5,
    borderColor: '#31553e',
  },
  moodEmoji: {
    fontSize: 22,
  },
  moodLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#5f665f',
    marginTop: 4,
  },
  textArea: {
    borderWidth: 1,
    borderColor: 'rgba(61, 63, 52, 0.1)',
    borderRadius: 8,
    padding: 10,
    fontSize: 13,
    textAlignVertical: 'top',
    height: 80,
  },
  saveBtn: {
    backgroundColor: '#196c6c',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  saveBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
  sessionSelector: {
    gap: 8,
    paddingVertical: 6,
  },
  sessionBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: '#f4efe7',
  },
  sessionBtnActive: {
    backgroundColor: '#196c6c',
  },
  sessionBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1d2a24',
  },
  sessionBtnTextActive: {
    color: '#fff',
  },
  feeCycleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f4efe7',
  },
  feeDetails: {
    flex: 1,
    gap: 2,
  },
  feeTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1d2a24',
  },
  feeAmount: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#c2644a',
  },
  feeMeta: {
    fontSize: 10,
    color: '#5f665f',
  },
  payStatusBtn: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    minWidth: 75,
    alignItems: 'center',
  },
  payStatusBtnPaid: {
    backgroundColor: '#e3efe5',
  },
  payStatusBtnUnpaid: {
    backgroundColor: '#fde8df',
  },
  payStatusText: {
    fontSize: 11,
    fontWeight: '700',
  },
});
