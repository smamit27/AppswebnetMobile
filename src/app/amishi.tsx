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
  { value: '2030-31', label: '4th Standard', offset: 5 },
  { value: '2031-32', label: '5th Standard', offset: 6 },
  { value: '2032-33', label: '6th Standard', offset: 7 },
  { value: '2033-34', label: '7th Standard', offset: 8 },
  { value: '2034-35', label: '8th Standard', offset: 9 },
  { value: '2035-36', label: '9th Standard', offset: 10 },
  { value: '2036-37', label: '10th Standard', offset: 11 },
  { value: '2037-38', label: '11th Standard', offset: 12 },
  { value: '2038-39', label: '12th Standard', offset: 13 },
];

export default function AmishiScreen() {
  const { user, isAuthorized } = useAuth();
  const [activeSection, setActiveSection] = useState<'habits' | 'fees'>('habits');
  const [feesSession, setFeesSession] = useState('2025-26');

  // Habits states
  const todayStr = new Date().toISOString().slice(0, 10);
  const activities = useCollection('activities/amishi/daily', [], user, 'date', 'desc');
  const todayData = activities.items.find(i => i.date === todayStr) || { habits: DEFAULT_HABITS, mood: '', notes: '' };
  
  const [mood, setMood] = useState(todayData.mood || '');
  const [notes, setNotes] = useState(todayData.notes || '');

  // Fees state
  const feesCollectionPath = feesSession === '2025-26' ? 'activities/amishi/fees' : `activities/amishi/fees_${feesSession.replace('-', '_')}`;
  const fees = useCollection(feesCollectionPath, [], user, 'id', 'asc');

  const currentSessionConfig = SESSIONS_DATA.find(s => s.value === feesSession) || SESSIONS_DATA[0];
  const offset = currentSessionConfig.offset;
  const is2025 = offset === 0;
  
  const baseMonthly = 10750;
  const monthlyInc = 1000;

  const FEE_STRUCTURE = useMemo(() => {
    return {
      monthly: baseMonthly + (offset * monthlyInc),
      bimonthly: (baseMonthly + (offset * monthlyInc)) * 2,
      misc: is2025 ? 6000 : 6600,
      books: is2025 ? 0 : 6662,
      admission: is2025 ? 140000 : 0,
      registration: is2025 ? 2500 : 0,
      stationaryCloth: is2025 ? 12000 : 0
    };
  }, [offset, is2025]);

  const baseYear = parseInt(feesSession.split('-')[0], 10);
  const nextYear = baseYear + 1;
  const sessionStr = `(${feesSession})`;

  const CYCLES = useMemo(() => {
    const list = [
      { id: 'cycle_6', monthGroup: `April-${baseYear}`, feeHead: 'Education Fee', forPeriod: `APR-MAY ${sessionStr}`, amount: FEE_STRUCTURE.bimonthly },
      { id: 'misc',    monthGroup: `April-${baseYear}`, feeHead: `Annual Miscellaneous Charge`, forPeriod: sessionStr, amount: FEE_STRUCTURE.misc },
      { id: 'cycle_1', monthGroup: `June-${baseYear}`, feeHead: 'Education Fee', forPeriod: `JUN-JUL ${sessionStr}`, amount: FEE_STRUCTURE.bimonthly },
      { id: 'cycle_2', monthGroup: `August-${baseYear}`, feeHead: 'Education Fee', forPeriod: `AUG-SEP ${sessionStr}`, amount: FEE_STRUCTURE.bimonthly },
      { id: 'cycle_3', monthGroup: `October-${baseYear}`, feeHead: 'Education Fee', forPeriod: `OCT-NOV ${sessionStr}`, amount: FEE_STRUCTURE.bimonthly },
      { id: 'cycle_4', monthGroup: `December-${baseYear}`, feeHead: 'Education Fee', forPeriod: `DEC-JAN ${sessionStr}`, amount: FEE_STRUCTURE.bimonthly },
      { id: 'cycle_5', monthGroup: `February-${nextYear}`, feeHead: 'Education Fee', forPeriod: `FEB-MAR ${sessionStr}`, amount: FEE_STRUCTURE.bimonthly },
    ];

    if (is2025) {
      list.unshift({ id: 'registration', monthGroup: `October-${baseYear - 1}`, feeHead: 'Registration Fee', forPeriod: sessionStr, amount: FEE_STRUCTURE.registration });
      list.unshift({ id: 'admission', monthGroup: `December-${baseYear - 1}`, feeHead: 'Admission Fee', forPeriod: sessionStr, amount: FEE_STRUCTURE.admission });
      list.splice(4, 0, { id: 'stationary_cloth', monthGroup: `June-${baseYear}`, feeHead: `Stationery + Cloth`, forPeriod: sessionStr, amount: FEE_STRUCTURE.stationaryCloth });
    } else {
      list.splice(2, 0, { id: 'books', monthGroup: `April-${baseYear}`, feeHead: `Books & Stationery`, forPeriod: sessionStr, amount: FEE_STRUCTURE.books });
    }
    return list;
  }, [baseYear, nextYear, sessionStr, is2025, FEE_STRUCTURE]);

  // Totals calculations
  const totalDue = useMemo(() => CYCLES.reduce((sum, c) => sum + c.amount, 0), [CYCLES]);
  const totalPaid = useMemo(() => {
    return CYCLES.reduce((sum, c) => {
      const match = fees.items.find(f => f.id === c.id);
      return match?.paid ? sum + c.amount : sum;
    }, 0);
  }, [CYCLES, fees.items]);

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

  const handleBulkImport = async () => {
    if (feesSession !== '2025-26') {
      Alert.alert('Info', 'Switch to 2025-26 session first to import records.');
      return;
    }
    const records = [
      { id: 'registration', paid: true, payDate: '2024-10-20', refNo: 'Manual Entry' },
      { id: 'admission', paid: true, payDate: '2024-12-17', refNo: 'DPSPU2526/00192' },
      { id: 'cycle_6', paid: true, payDate: '2025-04-05', refNo: 'ecs_38 (144)' },
      { id: 'misc', paid: true, payDate: '2025-04-05', refNo: 'NACH/530' },
      { id: 'cycle_1', paid: true, payDate: '2025-06-05', refNo: 'ecs_39 (3707)' },
      { id: 'stationary_cloth', paid: true, payDate: '2025-06-05', refNo: 'Manual Entry' },
      { id: 'cycle_2', paid: true, payDate: '2025-08-05', refNo: 'ecs_40 (7227)' },
      { id: 'cycle_3', paid: true, payDate: '2025-10-05', refNo: 'ecs_41 (11082)' },
      { id: 'cycle_4', paid: true, payDate: '2025-12-05', refNo: 'ecs_42 (14519)' },
      { id: 'cycle_5', paid: true, payDate: '2026-02-05', refNo: 'ecs_43 (17934)' },
    ];
    try {
      for (const r of records) {
        const item = fees.items.find(f => f.id === r.id);
        if (item) {
          await fees.update(item.id, r);
        } else {
          await fees.add(r);
        }
      }
      Alert.alert('Imported', '2025-26 school fees records successfully synced from database.');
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
              
              {isAuthorized && is2025 && (
                <TouchableOpacity style={styles.importBtn} onPress={handleBulkImport}>
                  <Text style={styles.importBtnText}>📥 Import / Sync Bulk 2025-26 Records</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Totals Summary */}
            <View style={styles.totalsContainer}>
              <View style={styles.totalBox}>
                <Text style={styles.totalLabel}>Total Due</Text>
                <Text style={styles.totalNum}>₹{totalDue.toLocaleString('en-IN')}</Text>
              </View>
              <View style={styles.totalBox}>
                <Text style={styles.totalLabel}>Total Paid</Text>
                <Text style={[styles.totalNum, { color: '#31553e' }]}>₹{totalPaid.toLocaleString('en-IN')}</Text>
              </View>
              <View style={styles.totalBox}>
                <Text style={styles.totalLabel}>Remaining</Text>
                <Text style={[styles.totalNum, { color: '#c24a6b' }]}>₹{(totalDue - totalPaid).toLocaleString('en-IN')}</Text>
              </View>
            </View>

            {/* Structure info summary */}
            <View style={styles.structureCard}>
              <View style={styles.structCol}>
                <Text style={styles.structLabel}>Monthly</Text>
                <Text style={styles.structVal}>₹{FEE_STRUCTURE.monthly.toLocaleString('en-IN')}</Text>
              </View>
              <View style={styles.structCol}>
                <Text style={styles.structLabel}>Bi-Monthly</Text>
                <Text style={styles.structVal}>₹{FEE_STRUCTURE.bimonthly.toLocaleString('en-IN')}</Text>
              </View>
              {!is2025 && (
                <View style={styles.structCol}>
                  <Text style={styles.structLabel}>Books</Text>
                  <Text style={styles.structVal}>₹{FEE_STRUCTURE.books.toLocaleString('en-IN')}</Text>
                </View>
              )}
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
                      <Text style={styles.feeAmount}>₹{c.amount.toLocaleString('en-IN')} • <Text style={styles.feePeriod}>{c.forPeriod}</Text></Text>
                      {isPaid && paidItem?.payDate ? (
                        <Text style={styles.feeMeta}>Paid on {paidItem.payDate} {paidItem.refNo ? `• Ref: ${paidItem.refNo}` : ''}</Text>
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
  importBtn: {
    backgroundColor: '#e3efe5',
    borderColor: '#31553e',
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  importBtnText: {
    color: '#31553e',
    fontWeight: '700',
    fontSize: 12,
  },
  totalsContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  totalBox: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(61, 63, 52, 0.1)',
  },
  totalLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#5f665f',
    textTransform: 'uppercase',
  },
  totalNum: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#1d2a24',
    marginTop: 4,
  },
  structureCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderWidth: 1,
    borderColor: 'rgba(61, 63, 52, 0.1)',
  },
  structCol: {
    alignItems: 'center',
  },
  structLabel: {
    fontSize: 9,
    color: '#5f665f',
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  structVal: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#1d2a24',
    marginTop: 2,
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
    fontSize: 13,
    fontWeight: '700',
    color: '#c2644a',
  },
  feePeriod: {
    fontWeight: 'normal',
    color: '#5f665f',
    fontSize: 11,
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
