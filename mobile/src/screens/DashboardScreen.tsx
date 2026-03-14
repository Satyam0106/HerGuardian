import React, { useState, useContext, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Platform } from 'react-native';
import * as Haptics from 'expo-haptics';
import { AuthContext } from '../context/AuthContext';
import api from '../api/config';

export default function DashboardScreen({ navigation }: any) {
  const { user, logout } = useContext(AuthContext);
  const [activeAlertId, setActiveAlertId] = useState<string | null>(null);
  const [isHolding, setIsHolding] = useState(false);
  
  const holdTimer = useRef<NodeJS.Timeout | null>(null);

  const triggerAlert = async () => {
    try {
      // In a real app we would get the actual user location here
      // For MVP, we mock the coordinates
      const mockLocation = { latitude: 40.7128, longitude: -74.0060 };
      
      const response = await api.post('/alerts/trigger', mockLocation);
      setActiveAlertId(response.data.alertId);
      
      if (Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
      
      Alert.alert('SOS Triggered', 'Emergency Contacts have been notified.');
    } catch (e: any) {
      Alert.alert('Error', e.response?.data?.error || 'Failed to trigger SOS');
    }
  };

  // Mock Live Tracking
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (activeAlertId) {
      interval = setInterval(async () => {
        try {
          // Send tiny random offsets to simulate movement
          const lat = 40.7128 + (Math.random() - 0.5) * 0.001;
          const lng = -74.0060 + (Math.random() - 0.5) * 0.001;
          await api.post('/locations', { alertId: activeAlertId, latitude: lat, longitude: lng });
        } catch (error) {
          console.error('Tracking failed', error);
        }
      }, 5000); // every 5 seconds
    }
    return () => clearInterval(interval);
  }, [activeAlertId]);

  const resolveAlert = async () => {
    if (!activeAlertId) return;
    try {
      await api.patch(`/alerts/${activeAlertId}/resolve`);
      setActiveAlertId(null);
      
      if (Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      
      Alert.alert('Resolved', 'SOS has been cancelled successfully.');
    } catch (e) {
      Alert.alert('Error', 'Failed to resolve SOS');
    }
  };

  const onButtonPressIn = () => {
    if (activeAlertId) return; // Don't trigger again if active
    setIsHolding(true);
    
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    }

    holdTimer.current = setTimeout(() => {
      triggerAlert();
      setIsHolding(false);
    }, 2000); // 2-second hold
  };

  const onButtonPressOut = () => {
    if (holdTimer.current && isHolding) {
      clearTimeout(holdTimer.current);
      setIsHolding(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>HerGuardian</Text>
      
      <View style={styles.statusBox}>
        <Text style={styles.statusText}>
          System Status: {activeAlertId ? 'SOS ACTIVE' : 'Monitoring'}
        </Text>
      </View>

      <TouchableOpacity 
        style={[
          styles.sosButton, 
          activeAlertId ? styles.sosActiveBtn : null,
          isHolding && !activeAlertId ? styles.sosHoldingBtn : null
        ]}
        activeOpacity={0.8}
        onPressIn={onButtonPressIn}
        onPressOut={onButtonPressOut}
        onPress={() => activeAlertId && resolveAlert()}
      >
        <Text style={styles.sosText}>
          {activeAlertId ? 'TAP TO CANCEL' : 'HOLD SOS'}
        </Text>
      </TouchableOpacity>
      
      {!activeAlertId && (
        <Text style={styles.hintText}>Hold the button for 2 seconds to alert contacts</Text>
      )}

      <View style={styles.footerRow}>
        <TouchableOpacity style={styles.footerBtn} onPress={() => navigation.navigate('Contacts')}>
          <Text style={styles.footerText}>Contacts</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.footerBtn} onPress={() => navigation.navigate('Helplines')}>
          <Text style={styles.footerText}>Helplines</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.footerBtn} onPress={logout}>
          <Text style={styles.footerText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: '#0A192F',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 40,
    marginTop: 40,
  },
  statusBox: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    marginBottom: 60,
  },
  statusText: {
    color: '#A0AEC0',
    fontSize: 16,
    fontWeight: '600',
  },
  sosButton: {
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: '#DC2626',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 30,
    elevation: 10,
    shadowColor: '#DC2626',
    shadowOpacity: 0.5,
    shadowRadius: 20,
  },
  sosHoldingBtn: {
    transform: [{ scale: 1.05 }],
    backgroundColor: '#991B1B',
  },
  sosActiveBtn: {
    backgroundColor: '#000',
    borderWidth: 4,
    borderColor: '#DC2626',
    shadowColor: '#000',
  },
  sosText: {
    color: '#fff',
    fontSize: 32,
    fontWeight: 'bold',
    letterSpacing: 2,
    textAlign: 'center',
  },
  hintText: {
    color: '#64748B',
    marginBottom: 40,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    position: 'absolute',
    bottom: 40,
    paddingHorizontal: 24,
  },
  footerBtn: {
    padding: 12,
    backgroundColor: '#1E293B',
    borderRadius: 8,
  },
  footerText: {
    color: '#60A5FA',
    fontSize: 14,
    fontWeight: '600',
  },
});
