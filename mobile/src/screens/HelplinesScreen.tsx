import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Linking, Platform } from 'react-native';

const HELPLINES = [
  { id: '1', name: 'National Emergency', number: '112', color: '#DC2626' },
  { id: '2', name: 'Police', number: '100', color: '#3B82F6' },
  { id: '3', name: 'Ambulance', number: '108', color: '#10B981' },
  { id: '4', name: 'Women Helpline', number: '1091', color: '#D946EF' },
  { id: '5', name: 'Domestic Abuse', number: '181', color: '#F59E0B' },
];

export default function HelplinesScreen() {
  const callNumber = (phone: string) => {
    let phoneNumber = phone;
    if (Platform.OS !== 'android') {
      phoneNumber = `telprompt:${phone}`;
    } else {
      phoneNumber = `tel:${phone}`;
    }
    Linking.canOpenURL(phoneNumber)
      .then(supported => {
        if (!supported) {
          console.log('Phone number is not available');
        } else {
          return Linking.openURL(phoneNumber);
        }
      })
      .catch(err => console.log(err));
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Emergency Helplines</Text>
      <Text style={styles.subtitle}>Tap any button to call immediately.</Text>

      <View style={styles.grid}>
        {HELPLINES.map((helpline) => (
          <TouchableOpacity
            key={helpline.id}
            style={[styles.card, { borderLeftColor: helpline.color }]}
            onPress={() => callNumber(helpline.number)}
          >
            <Text style={styles.cardName}>{helpline.name}</Text>
            <Text style={styles.cardNumber}>{helpline.number}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: '#0A192F',
  },
  title: {
    fontSize: 28,
    color: '#fff',
    fontWeight: 'bold',
    marginBottom: 8,
    marginTop: 40,
  },
  subtitle: {
    color: '#A0AEC0',
    marginBottom: 30,
    fontSize: 16,
  },
  grid: {
    flexDirection: 'column',
    gap: 16,
  },
  card: {
    backgroundColor: '#1E293B',
    padding: 24,
    borderRadius: 12,
    borderLeftWidth: 6,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 3,
  },
  cardName: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  cardNumber: {
    color: '#A0AEC0',
    fontSize: 24,
    fontWeight: 'bold',
  },
});
