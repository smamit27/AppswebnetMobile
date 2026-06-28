import React, { useState, useMemo } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../hooks/useAuth';
import { useCollection } from '../hooks/useCollection';

const FINANCIAL_YEAR_MONTHS = Array.from({ length: 12 }, (_, i) => {
  const d = new Date(new Date().getFullYear(), new Date().getMonth() - 5 + i, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
});

function formatMonthTab(mv: string) {
  const [y, m] = mv.split('-').map(Number);
  const curr = new Date(y, m - 1, 1);
  const prev = new Date(y, m - 2, 1);
  const shortPrev = prev.toLocaleString('en-US', { month: 'short' });
  const shortCurr = curr.toLocaleString('en-US', { month: 'short' });
  const yy = curr.toLocaleString('en-US', { year: '2-digit' });
  return `${shortPrev} - ${shortCurr} '${yy}`;
}

function formatMonthFull(mv: string) {
  const [y, m] = mv.split('-').map(Number);
  const curr = new Date(y, m - 1, 1);
  const prev = new Date(y, m - 2, 1);
  const longPrev = prev.toLocaleString('en-US', { month: 'long' });
  const longCurr = curr.toLocaleString('en-US', { month: 'long' });
  const yyyy = curr.getFullYear();
  return `25 ${longPrev} - 24 ${longCurr} ${yyyy}`;
}

const toNum = (v: any) => parseFloat(v) || 0;
const fmtAmt = (v: any) => Number(v).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function FinanceScreen() {
  const { user, isAuthorized } = useAuth();
  const [activePerson, setActivePerson] = useState<'Amit' | 'Sweta' | 'Family'>('Family');
  const [selectedMonth, setSelectedMonth] = useState(FINANCIAL_YEAR_MONTHS[5]);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeViewTab, setActiveViewTab] = useState<'income' | 'expense' | 'compare'>('compare');
  const [modalVisible, setModalVisible] = useState(false);
  const [modalType, setModalType] = useState<'income' | 'expense'>('income');

  // Form states for adding new row
  const [detailsTitle, setDetailsTitle] = useState('');
  const [detailsSub, setDetailsSub] = useState('');
  const [category, setCategory] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toLocaleDateString('en-GB'));
  const [modeOrWallet, setModeOrWallet] = useState('');

  const personKey = activePerson.toLowerCase();
  const collectionId = `financeMonthly_${personKey}`;
  const recordId = `${personKey}_${selectedMonth}`;

  // Fetch Firestore collection (ordered by updated time or default)
  const { items, update } = useCollection(
    collectionId,
    [],
    user,
    'month',
    'desc'
  );

  // Filter current record
  const currentMonthData = useMemo(() => {
    return items.find((item) => item.id === recordId) || { income: [], expenses: [] };
  }, [items, recordId]);

  const incomeList = currentMonthData.income || [];
  const expensesList = currentMonthData.expenses || [];

  const filteredIncome = useMemo(() => {
    return incomeList.filter((row: any) => {
      return !searchTerm ||
        (row.date || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (row.source || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (row.remark || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        String(row.amount || '').includes(searchTerm);
    });
  }, [incomeList, searchTerm]);

  const filteredExpenses = useMemo(() => {
    return expensesList.filter((row: any) => {
      return !searchTerm ||
        (row.date || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (row.vendor || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (row.purpose || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        String(row.amount || '').includes(searchTerm);
    });
  }, [expensesList, searchTerm]);

  const totalIncome = useMemo(() => filteredIncome.reduce((s: number, r: any) => s + toNum(r.amount), 0), [filteredIncome]);
  const totalExpense = useMemo(() => filteredExpenses.reduce((s: number, r: any) => s + toNum(r.amount), 0), [filteredExpenses]);
  const balance = totalIncome - totalExpense;

  const handleAddRow = async () => {
    if (!isAuthorized) {
      Alert.alert('Restricted', 'You must be signed in with an authorized account to add records.');
      return;
    }
    if (!detailsTitle || !amount) {
      Alert.alert('Required Fields', 'Please fill in Title/Source and Amount.');
      return;
    }

    const newRow = modalType === 'income'
      ? {
          date,
          source: detailsTitle,
          amount: toNum(amount),
          remark: detailsSub,
          category,
          creditedTo: modeOrWallet
        }
      : {
          date,
          vendor: detailsTitle,
          amount: toNum(amount),
          purpose: detailsSub,
          category,
          paymentMode: modeOrWallet,
          refNo: ''
        };

    const nextIncome = modalType === 'income' ? [...incomeList, newRow] : incomeList;
    const nextExpenses = modalType === 'expense' ? [...expensesList, newRow] : expensesList;

    try {
      await update(recordId, {
        person: personKey,
        month: selectedMonth,
        income: nextIncome,
        expenses: nextExpenses
      });
      setModalVisible(false);
      // Reset form
      setDetailsTitle('');
      setDetailsSub('');
      setCategory('');
      setAmount('');
      setModeOrWallet('');
    } catch (err) {
      console.error(err);
      Alert.alert('Save failed', 'Unable to add record.');
    }
  };

  const handleDeleteItem = async (index: number, type: 'income' | 'expense') => {
    if (!isAuthorized) {
      Alert.alert('Restricted', 'Only authorized users can delete.');
      return;
    }

    const nextIncome = type === 'income' ? incomeList.filter((_: any, idx: number) => idx !== index) : incomeList;
    const nextExpenses = type === 'expense' ? expensesList.filter((_: any, idx: number) => idx !== index) : expensesList;

    try {
      await update(recordId, {
        income: nextIncome,
        expenses: nextExpenses
      });
    } catch (err) {
      console.error(err);
      Alert.alert('Delete failed', 'Could not delete item.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Ledger Person Selector Header */}
      <View style={styles.personSelector}>
        {(['Family', 'Amit', 'Sweta'] as const).map(p => (
          <TouchableOpacity
            key={p}
            style={[styles.personBtn, activePerson === p && styles.personBtnActive]}
            onPress={() => setActivePerson(p)}
          >
            <Text style={[styles.personBtnText, activePerson === p && styles.personBtnTextActive]}>
              {p === 'Family' ? '🏠 Family' : p === 'Amit' ? '👔 Amit' : '💼 Sweta'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Horizontal Month Tab Bar */}
      <View style={styles.tabBarContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.monthTabs}>
          {FINANCIAL_YEAR_MONTHS.map(mv => (
            <TouchableOpacity
              key={mv}
              style={[styles.monthTab, selectedMonth === mv && styles.monthTabActive]}
              onPress={() => setSelectedMonth(mv)}
            >
              <Text style={[styles.monthTabText, selectedMonth === mv && styles.monthTabTextActive]}>
                {formatMonthTab(mv)}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Title */}
        <Text style={styles.headerTitle}>{activePerson}'s Ledger</Text>
        <Text style={styles.headerSubtitle}>{formatMonthFull(selectedMonth)}</Text>

        {/* Summary Cards */}
        <View style={styles.summaryGrid}>
          <View style={[styles.summaryCard, { borderLeftColor: '#196c6c', backgroundColor: '#dff5f1' }]}>
            <Text style={styles.summaryLabel}>Income</Text>
            <Text style={[styles.summaryAmount, { color: '#196c6c' }]}>₹{fmtAmt(totalIncome)}</Text>
          </View>
          <View style={[styles.summaryCard, { borderLeftColor: '#c2644a', backgroundColor: '#fde8df' }]}>
            <Text style={styles.summaryLabel}>Expenses</Text>
            <Text style={[styles.summaryAmount, { color: '#c2644a' }]}>₹{fmtAmt(totalExpense)}</Text>
          </View>
          <View style={[styles.summaryCard, {
            borderLeftColor: balance >= 0 ? '#31553e' : '#c24a6b',
            backgroundColor: balance >= 0 ? '#e3efe5' : '#fde8ef'
          }]}>
            <Text style={styles.summaryLabel}>Balance</Text>
            <Text style={[styles.summaryAmount, { color: balance >= 0 ? '#31553e' : '#c24a6b' }]}>₹{fmtAmt(balance)}</Text>
          </View>
        </View>

        {/* Search */}
        <TextInput
          style={styles.searchInput}
          placeholder="🔍 Search transactions..."
          value={searchTerm}
          onChangeText={setSearchTerm}
        />

        {/* View Tabs */}
        <View style={styles.viewTabs}>
          {(['income', 'expense', 'compare'] as const).map(tab => (
            <TouchableOpacity
              key={tab}
              style={[
                styles.viewTab,
                activeViewTab === tab && styles.viewTabActive,
                activeViewTab === tab && {
                  borderBottomColor: tab === 'income' ? '#196c6c' : tab === 'expense' ? '#c2644a' : '#6b4fa0'
                }
              ]}
              onPress={() => setActiveViewTab(tab)}
            >
              <Text style={[
                styles.viewTabText,
                activeViewTab === tab && styles.viewTabTextActive,
                activeViewTab === tab && {
                  color: tab === 'income' ? '#196c6c' : tab === 'expense' ? '#c2644a' : '#6b4fa0'
                }
              ]}>
                {tab.toUpperCase()}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Transaction Lists */}
        {(activeViewTab === 'income' || activeViewTab === 'compare') && (
          <View style={styles.sectionCard}>
            <Text style={[styles.sectionTitle, { color: '#196c6c' }]}>📥 Income Ledger</Text>
            {filteredIncome.length === 0 ? (
              <Text style={styles.emptyText}>No income records found</Text>
            ) : (
              filteredIncome.map((item: any, idx: number) => (
                <View key={`inc-${idx}`} style={styles.txRow}>
                  <View style={styles.txDetails}>
                    <Text style={styles.txTitle}>{item.source}</Text>
                    <Text style={styles.txSub}>{item.remark || 'Income'} • {item.date}</Text>
                  </View>
                  <Text style={[styles.txAmount, { color: '#196c6c' }]}>+₹{fmtAmt(item.amount)}</Text>
                  {isAuthorized && (
                    <TouchableOpacity onPress={() => handleDeleteItem(idx, 'income')} style={styles.deleteBtn}>
                      <Text style={styles.deleteText}>✕</Text>
                    </TouchableOpacity>
                  )}
                </View>
              ))
            )}
          </View>
        )}

        {(activeViewTab === 'expense' || activeViewTab === 'compare') && (
          <View style={styles.sectionCard}>
            <Text style={[styles.sectionTitle, { color: '#c2644a' }]}>📤 Expense Ledger</Text>
            {filteredExpenses.length === 0 ? (
              <Text style={styles.emptyText}>No expense records found</Text>
            ) : (
              filteredExpenses.map((item: any, idx: number) => (
                <View key={`exp-${idx}`} style={styles.txRow}>
                  <View style={styles.txDetails}>
                    <Text style={styles.txTitle}>{item.vendor}</Text>
                    <Text style={styles.txSub}>{item.purpose || 'Expense'} • {item.date}</Text>
                  </View>
                  <Text style={[styles.txAmount, { color: '#c2644a' }]}>-₹{fmtAmt(item.amount)}</Text>
                  {isAuthorized && (
                    <TouchableOpacity onPress={() => handleDeleteItem(idx, 'expense')} style={styles.deleteBtn}>
                      <Text style={styles.deleteText}>✕</Text>
                    </TouchableOpacity>
                  )}
                </View>
              ))
            )}
          </View>
        )}
      </ScrollView>

      {/* Floating Action Button */}
      {isAuthorized && (
        <TouchableOpacity
          style={styles.fab}
          onPress={() => {
            setModalType(activeViewTab === 'expense' ? 'expense' : 'income');
            setModalVisible(true);
          }}
        >
          <Text style={styles.fabText}>+</Text>
        </TouchableOpacity>
      )}

      {/* Add Transaction Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            <Text style={styles.modalHeader}>Add Transaction</Text>
            
            <View style={styles.modalToggle}>
              <TouchableOpacity
                style={[styles.toggleBtn, modalType === 'income' && styles.toggleBtnActive]}
                onPress={() => setModalType('income')}
              >
                <Text style={[styles.toggleBtnText, modalType === 'income' && styles.toggleBtnTextActive]}>INCOME</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.toggleBtn, modalType === 'expense' && styles.toggleBtnActive]}
                onPress={() => setModalType('expense')}
              >
                <Text style={[styles.toggleBtnText, modalType === 'expense' && styles.toggleBtnTextActive]}>EXPENSE</Text>
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.modalInput}
              placeholder={modalType === 'income' ? 'Income Source (e.g. Salary)' : 'Vendor (e.g. Swiggy)'}
              value={detailsTitle}
              onChangeText={setDetailsTitle}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Description / Remarks"
              value={detailsSub}
              onChangeText={setDetailsSub}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Category (e.g. Food, Salary, Investment)"
              value={category}
              onChangeText={setCategory}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Amount (₹)"
              keyboardType="numeric"
              value={amount}
              onChangeText={setAmount}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Payment Mode / Wallet"
              value={modeOrWallet}
              onChangeText={setModeOrWallet}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Date (DD/MM/YYYY)"
              value={date}
              onChangeText={setDate}
            />

            <View style={styles.modalActions}>
              <TouchableOpacity style={[styles.actionBtn, styles.cancelBtn]} onPress={() => setModalVisible(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.actionBtn, styles.saveBtn]} onPress={handleAddRow}>
                <Text style={styles.saveBtnText}>Save</Text>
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
  personSelector: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: 8,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(61, 63, 52, 0.05)',
  },
  personBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: '#f4efe7',
  },
  personBtnActive: {
    backgroundColor: '#196c6c',
  },
  personBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1d2a24',
  },
  personBtnTextActive: {
    color: '#fff',
  },
  tabBarContainer: {
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(61, 63, 52, 0.1)',
  },
  monthTabs: {
    padding: 10,
    gap: 8,
  },
  monthTab: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(61, 63, 52, 0.1)',
    backgroundColor: '#fff',
  },
  monthTabActive: {
    backgroundColor: '#196c6c',
    borderColor: '#196c6c',
  },
  monthTabText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1d2a24',
  },
  monthTabActiveText: {
    color: '#fff',
  },
  monthTabTextActive: {
    color: '#fff',
  },
  scrollContent: {
    padding: 16,
    gap: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1d2a24',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#5f665f',
    marginTop: -8,
  },
  summaryGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  summaryCard: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  summaryLabel: {
    fontSize: 10,
    color: '#5f665f',
    textTransform: 'uppercase',
    fontWeight: '600',
  },
  summaryAmount: {
    fontSize: 15,
    fontWeight: 'bold',
    marginTop: 4,
  },
  searchInput: {
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(61, 63, 52, 0.1)',
    padding: 10,
    fontSize: 14,
  },
  viewTabs: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(61, 63, 52, 0.1)',
  },
  viewTab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  viewTabActive: {},
  viewTabText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#5f665f',
  },
  viewTabTextActive: {
    fontWeight: 'bold',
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
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  emptyText: {
    fontSize: 13,
    color: '#5f665f',
    textAlign: 'center',
    paddingVertical: 12,
  },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f4efe7',
  },
  txDetails: {
    flex: 1,
    gap: 2,
  },
  txTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1d2a24',
  },
  txSub: {
    fontSize: 11,
    color: '#5f665f',
  },
  txAmount: {
    fontSize: 14,
    fontWeight: 'bold',
    marginRight: 8,
  },
  deleteBtn: {
    padding: 6,
    borderRadius: 4,
    backgroundColor: '#fde8ef',
  },
  deleteText: {
    color: '#c24a6b',
    fontWeight: 'bold',
    fontSize: 12,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#196c6c',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  fabText: {
    color: '#fff',
    fontSize: 28,
    lineHeight: 30,
    fontWeight: 'bold',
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
    marginBottom: 8,
  },
  modalToggle: {
    flexDirection: 'row',
    borderRadius: 8,
    backgroundColor: '#f4efe7',
    padding: 4,
  },
  toggleBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: 6,
  },
  toggleBtnActive: {
    backgroundColor: '#fff',
  },
  toggleBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#5f665f',
  },
  toggleBtnTextActive: {
    color: '#1d2a24',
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
