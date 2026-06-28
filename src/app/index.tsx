import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../hooks/useAuth';
import { useCollection } from '../hooks/useCollection';

export default function HomeScreen() {
  const { user, isAuthorized, signInWithMockEmail, logout } = useAuth();
  const [emailInput, setEmailInput] = useState('');

  // Fetch Firestore metrics for home dashboard
  const events = useCollection('familyEvents', [], user);
  const activities = useCollection('activities/amishi/daily', [], user);
  const finance = useCollection('financeMonthly_family', [], user);

  // Simple greeting based on time of day
  const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const handleMockLogin = () => {
    if (!emailInput.trim()) {
      Alert.alert('Required', 'Please enter your email.');
      return;
    }
    signInWithMockEmail(emailInput.trim().toLowerCase());
    setEmailInput('');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        {/* Welcome Header Banner */}
        <View style={styles.welcomeCard}>
          <Text style={styles.greetingText}>
            {getGreeting()}, Amit, Sweta & Amishi! 🌿
          </Text>
          <Text style={styles.subtext}>AppsWebNet Dashboard Overview</Text>
        </View>

        {/* Auth / Account Profile Section */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>👤 Account & Access</Text>
          {user ? (
            <View style={styles.profileRow}>
              <View style={styles.profileDetails}>
                <Text style={styles.profileName}>{user.displayName || 'User'}</Text>
                <Text style={styles.profileEmail}>{user.email}</Text>
                <Text style={[styles.accessBadge, { color: isAuthorized ? '#196c6c' : '#b98216' }]}>
                  {isAuthorized ? '✅ Authorized Full Access' : '⚠️ Guest / Restricted'}
                </Text>
              </View>
              <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
                <Text style={styles.logoutBtnText}>Sign Out</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.loginForm}>
              <Text style={styles.loginHint}>
                Log in with your Google / authorized email to edit metrics, logs, and trackers.
              </Text>
              <TextInput
                style={styles.loginInput}
                placeholder="Enter authorized email (e.g. sweta@gmail.com)"
                value={emailInput}
                onChangeText={setEmailInput}
                autoCapitalize="none"
                keyboardType="email-address"
              />
              <TouchableOpacity style={styles.loginBtn} onPress={handleMockLogin}>
                <Text style={styles.loginBtnText}>Continue Access</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Dashboard Quick Stats */}
        <View style={styles.statsCard}>
          <Text style={styles.statsHeader}>🎯 Family Quick Stats</Text>
          
          <View style={styles.statsGrid}>
            <View style={styles.statBox}>
              <Text style={styles.statNum}>{events.items.length}</Text>
              <Text style={styles.statLabel}>Events</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statNum}>{activities.items.length}</Text>
              <Text style={styles.statLabel}>Growth Logs</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statNum}>{finance.items.length}</Text>
              <Text style={styles.statLabel}>Monthly Cycles</Text>
            </View>
          </View>
        </View>

        {/* Brand Banner */}
        <View style={styles.brandContainer}>
          <Image
            source={require('../../assets/images/logo.png')}
            style={styles.brandLogo}
            resizeMode="contain"
          />
          <Text style={styles.brandTitle}>AppsWebNet Dashboard</Text>
          <Text style={styles.brandSub}>Insights. Analytics. Performance.</Text>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4efe7',
  },
  scrollContent: {
    padding: 16,
    gap: 16,
  },
  welcomeCard: {
    backgroundColor: '#31553e',
    borderRadius: 14,
    padding: 20,
  },
  greetingText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  subtext: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 4,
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
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  profileDetails: {
    flex: 1,
    gap: 2,
  },
  profileName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#1d2a24',
  },
  profileEmail: {
    fontSize: 12,
    color: '#5f665f',
  },
  accessBadge: {
    fontSize: 11,
    fontWeight: '700',
    marginTop: 4,
  },
  logoutBtn: {
    backgroundColor: '#fde8ef',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  logoutBtnText: {
    color: '#c24a6b',
    fontWeight: '700',
    fontSize: 12,
  },
  loginForm: {
    gap: 8,
  },
  loginHint: {
    fontSize: 12,
    color: '#5f665f',
    lineHeight: 16,
  },
  loginInput: {
    borderWidth: 1,
    borderColor: 'rgba(61, 63, 52, 0.1)',
    borderRadius: 8,
    padding: 10,
    fontSize: 13,
  },
  loginBtn: {
    backgroundColor: '#196c6c',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  loginBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 13,
  },
  statsCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: 'rgba(61, 63, 52, 0.1)',
  },
  statsHeader: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1d2a24',
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 8,
  },
  statBox: {
    alignItems: 'center',
  },
  statNum: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#196c6c',
  },
  statLabel: {
    fontSize: 11,
    color: '#5f665f',
    marginTop: 2,
    fontWeight: '600',
  },
  brandContainer: {
    alignItems: 'center',
    paddingVertical: 20,
    gap: 4,
  },
  brandLogo: {
    width: 60,
    height: 60,
    borderRadius: 12,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: 'rgba(61, 63, 52, 0.1)',
    marginBottom: 8,
  },
  brandTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1d2a24',
  },
  brandSub: {
    fontSize: 11,
    color: '#5f665f',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
});
