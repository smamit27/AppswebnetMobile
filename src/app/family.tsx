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

const ANNUAL_BIRTHDAYS = [
  { month: 9, day: 27, title: "Amit's Birthday 🎂", tag: 'family' },
  { month: 10, day: 24, title: "Sweta's Birthday 🎂", tag: 'sweta' },
  { month: 3, day: 24, title: "Amishi's Birthday 🎂", tag: 'amishi' }
];

const CLEANING_SCHEDULE = [
  { day: 'MONDAY', title: 'KITCHEN RESET', color: '#c24a6b', icon: '🍲', tasks: ['Wipe counters & appliances', 'Clean sink', 'Sweep & mop floor', 'Empty trash', 'Clean microwave'] },
  { day: 'TUESDAY', title: 'BATHROOM REFRESH', color: '#196c6c', icon: '🛁', tasks: ['Clean toilets', 'Wipe mirrors', 'Scrub sinks & counters', 'Clean shower/tub', 'Replace towels'] },
  { day: 'WEDNESDAY', title: 'DUST & DECLUTTER', color: '#b98216', icon: '🪴', tasks: ['Dust furniture', 'Declutter one room', 'Wipe baseboards', 'Organize surfaces'] },
  { day: 'THURSDAY', title: 'FLOORS DAY', color: '#6b4fa0', icon: '🧹', tasks: ['Vacuum all carpets', 'Sweep hard floors', 'Mop high-traffic areas', 'Shake out rugs'] },
  { day: 'FRIDAY', title: 'BEDROOMS', color: '#c24a6b', icon: '🛏️', tasks: ['Change sheets', 'Dust furniture', 'Vacuum floors', 'Put away laundry', 'Tidy nightstands'] },
  { day: 'SATURDAY', title: 'DEEP CLEAN ZONE', color: '#31553e', icon: '🧺', tasks: ['Clean fridge OR pantry', 'Wash windows', 'Organize closets', 'Clean doors & light switches'] },
  { day: 'SUNDAY', title: 'FAMILY RESET', color: '#c24a6b', icon: '☕', tasks: ['Meal prep', 'Plan the week', 'Put away clutter', 'Start laundry', 'Relax!'] },
];

const DAILY_TASKS = [
  { label: 'MAKE BEDS', icon: '🛏️', bg: '#fde8ef' },
  { label: 'WASH DISHES', icon: '🍽️', bg: '#f4dcc4' },
  { label: 'WIPE COUNTERS', icon: '🧽', bg: '#dff5f1' },
  { label: 'LOAD LAUNDRY', icon: '🧺', bg: '#ede8f7' },
  { label: 'TOY PICKUP', icon: '🧸', bg: '#fff0cc' },
];

export default function FamilyScreen() {
  const { user, isAuthorized } = useAuth();
  const [activeTab, setActiveTab] = useState<'calendar' | 'cleaning'>('calendar');
  const [modalVisible, setModalVisible] = useState(false);

  // Form states for calendar event
  const [eventTitle, setEventTitle] = useState('');
  const [eventDate, setEventDate] = useState(new Date().toISOString().slice(0, 10));
  const [eventTime, setEventTime] = useState('');
  const [eventTag, setEventTag] = useState('family');
  const [eventNote, setEventNote] = useState('');

  const { items: events, add: addEvent, remove: removeEvent } = useCollection('familyEvents', [], user, 'date', 'asc');

  const mergedEvents = useMemo(() => {
    const all = [...events];
    const currentYear = new Date().getFullYear();
    ANNUAL_BIRTHDAYS.forEach(bday => {
      all.push({
        id: `bday-${bday.tag}-${currentYear}`,
        title: bday.title,
        date: `${currentYear}-${String(bday.month).padStart(2, '0')}-${String(bday.day).padStart(2, '0')}`,
        time: '',
        tag: bday.tag,
        isBirthday: true,
      });
    });
    return all.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [events]);

  const handleAddEvent = async () => {
    if (!isAuthorized) {
      Alert.alert('Restricted', 'Log in to add events.');
      return;
    }
    if (!eventTitle || !eventDate) {
      Alert.alert('Required Fields', 'Please fill in Title and Date.');
      return;
    }
    try {
      await addEvent({
        title: eventTitle,
        date: eventDate,
        time: eventTime,
        tag: eventTag,
        note: eventNote,
      });
      setModalVisible(false);
      setEventTitle('');
      setEventTime('');
      setEventNote('');
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Failed to save event.');
    }
  };

  const handleDeleteEvent = async (id: string, isBirthday?: boolean) => {
    if (isBirthday) return;
    if (!isAuthorized) {
      Alert.alert('Restricted', 'Only authorized users can delete events.');
      return;
    }
    try {
      await removeEvent(id);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Selector Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'calendar' && styles.tabBtnActive]}
          onPress={() => setActiveTab('calendar')}
        >
          <Text style={[styles.tabBtnText, activeTab === 'calendar' && styles.tabBtnTextActive]}>📅 Family Calendar</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'cleaning' && styles.tabBtnActive]}
          onPress={() => setActiveTab('cleaning')}
        >
          <Text style={[styles.tabBtnText, activeTab === 'cleaning' && styles.tabBtnTextActive]}>🧹 Cleaning Schedule</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {activeTab === 'calendar' ? (
          <>
            {/* Calendar Events Card */}
            <View style={styles.sectionCard}>
              <View style={styles.sectionHeaderRow}>
                <Text style={styles.sectionTitle}>Upcoming Family Events</Text>
                {isAuthorized && (
                  <TouchableOpacity style={styles.addBtn} onPress={() => setModalVisible(true)}>
                    <Text style={styles.addBtnText}>+ Event</Text>
                  </TouchableOpacity>
                )}
              </View>

              {mergedEvents.length === 0 ? (
                <Text style={styles.emptyText}>No events listed.</Text>
              ) : (
                mergedEvents.map((ev: any) => (
                  <View key={ev.id} style={styles.eventRow}>
                    <View style={styles.eventDetails}>
                      <View style={styles.eventTitleRow}>
                        <Text style={styles.eventTitle}>{ev.title}</Text>
                        <View style={[styles.tagBadge, { backgroundColor: ev.tag === 'amishi' ? '#fff0cc' : ev.tag === 'sweta' ? '#dff5f1' : '#ede8f7' }]}>
                          <Text style={[styles.tagText, { color: ev.tag === 'amishi' ? '#b98216' : ev.tag === 'sweta' ? '#196c6c' : '#6b4fa0' }]}>
                            {ev.tag}
                          </Text>
                        </View>
                      </View>
                      <Text style={styles.eventMeta}>
                        {ev.date} {ev.time ? `• ⏰ ${ev.time}` : ''}
                      </Text>
                      {ev.note ? <Text style={styles.eventNote}>{ev.note}</Text> : null}
                    </View>
                    {!ev.isBirthday && isAuthorized && (
                      <TouchableOpacity onPress={() => handleDeleteEvent(ev.id)} style={styles.deleteBtn}>
                        <Text style={styles.deleteBtnText}>✕</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                ))
              )}
            </View>
          </>
        ) : (
          <>
            {/* Weekly cleaning list */}
            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>Weekly Deep Clean Rotation</Text>
              {CLEANING_SCHEDULE.map((item, idx) => (
                <View key={idx} style={[styles.cleaningRow, { borderLeftColor: item.color }]}>
                  <View style={styles.cleaningDayHeader}>
                    <Text style={[styles.cleaningDayText, { color: item.color }]}>{item.day}</Text>
                    <Text style={styles.cleaningTitle}>{item.icon} {item.title}</Text>
                  </View>
                  <View style={styles.taskList}>
                    {item.tasks.map((task, tIdx) => (
                      <Text key={tIdx} style={styles.taskItem}>♡ {task}</Text>
                    ))}
                  </View>
                </View>
              ))}
            </View>

            {/* Daily tasks grid */}
            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>Daily House Habits (10-15m)</Text>
              <View style={styles.dailyGrid}>
                {DAILY_TASKS.map((task, idx) => (
                  <View key={idx} style={styles.dailyItem}>
                    <View style={[styles.dailyIconCircle, { backgroundColor: task.bg }]}>
                      <Text style={styles.dailyIcon}>{task.icon}</Text>
                    </View>
                    <Text style={styles.dailyLabel}>{task.label}</Text>
                  </View>
                ))}
              </View>
            </View>
          </>
        )}
      </ScrollView>

      {/* Add Event Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            <Text style={styles.modalHeader}>Add Calendar Event</Text>

            <TextInput
              style={styles.modalInput}
              placeholder="Event Title"
              value={eventTitle}
              onChangeText={setEventTitle}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Date (YYYY-MM-DD)"
              value={eventDate}
              onChangeText={setEventDate}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Time (optional)"
              value={eventTime}
              onChangeText={setEventTime}
            />
            
            <Text style={styles.fieldLabel}>Who is this for?</Text>
            <View style={styles.tagSelector}>
              {['family', 'sweta', 'amishi', 'amit'].map(tag => (
                <TouchableOpacity
                  key={tag}
                  style={[styles.tagBtnSelect, eventTag === tag && styles.tagBtnSelectActive]}
                  onPress={() => setEventTag(tag)}
                >
                  <Text style={[styles.tagBtnSelectText, eventTag === tag && styles.tagBtnSelectTextActive]}>{tag}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TextInput
              style={styles.modalInput}
              placeholder="Add notes / location"
              value={eventNote}
              onChangeText={setEventNote}
            />

            <View style={styles.modalActions}>
              <TouchableOpacity style={[styles.actionBtn, styles.cancelBtn]} onPress={() => setModalVisible(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.actionBtn, styles.saveBtn]} onPress={handleAddEvent}>
                <Text style={styles.saveBtnText}>Save Event</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  addBtn: {
    backgroundColor: '#196c6c',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  addBtnText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
  emptyText: {
    fontSize: 13,
    color: '#5f665f',
    textAlign: 'center',
    paddingVertical: 12,
  },
  eventRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f4efe7',
  },
  eventDetails: {
    flex: 1,
    gap: 2,
  },
  eventTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  eventTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1d2a24',
  },
  tagBadge: {
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 8,
  },
  tagText: {
    fontSize: 9,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  eventMeta: {
    fontSize: 11,
    color: '#5f665f',
  },
  eventNote: {
    fontSize: 11,
    fontStyle: 'italic',
    color: '#7f857f',
    marginTop: 2,
  },
  deleteBtn: {
    padding: 6,
    backgroundColor: '#fde8ef',
    borderRadius: 4,
  },
  deleteBtnText: {
    color: '#c24a6b',
    fontSize: 11,
    fontWeight: 'bold',
  },
  cleaningRow: {
    borderLeftWidth: 4,
    paddingLeft: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f4efe7',
    gap: 4,
  },
  cleaningDayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cleaningDayText: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  cleaningTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1d2a24',
  },
  taskList: {
    gap: 2,
    marginTop: 4,
  },
  taskItem: {
    fontSize: 11,
    color: '#5f665f',
  },
  dailyGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  dailyItem: {
    alignItems: 'center',
    width: '18%',
  },
  dailyIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dailyIcon: {
    fontSize: 18,
  },
  dailyLabel: {
    fontSize: 9,
    textAlign: 'center',
    color: '#5f665f',
    marginTop: 4,
    fontWeight: '600',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    gap: 12,
  },
  modalHeader: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1d2a24',
    textAlign: 'center',
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#5f665f',
    textTransform: 'uppercase',
  },
  tagSelector: {
    flexDirection: 'row',
    gap: 6,
    paddingBottom: 8,
  },
  tagBtnSelect: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#f4efe7',
  },
  tagBtnSelectActive: {
    backgroundColor: '#196c6c',
  },
  tagBtnSelectText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1d2a24',
  },
  tagBtnSelectTextActive: {
    color: '#fff',
  },
  modalInput: {
    borderWidth: 1,
    borderColor: 'rgba(61, 63, 52, 0.1)',
    borderRadius: 8,
    padding: 10,
    fontSize: 14,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelBtn: {
    backgroundColor: '#f4efe7',
  },
  cancelBtnText: {
    color: '#1d2a24',
    fontWeight: '700',
  },
  saveBtn: {
    backgroundColor: '#196c6c',
  },
  saveBtnText: {
    color: '#fff',
    fontWeight: '700',
  },
});
