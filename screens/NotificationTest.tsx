import React, { useEffect, useState } from 'react';
import {
  SafeAreaView,
  StyleSheet,
  Pressable,
  Text,
  ActivityIndicator,
} from 'react-native';

import {
  initializeNotifications,
  sendImmediateNotificationAsync,
  scheduleLocalNotificationAsync,
} from '../utils/notifications';

export default function NotificationDemoScreen() {
  const [ready, setReady] = useState(false);

  // Request permission once at mount
  useEffect(() => {
    initializeNotifications()
      .then(() => setReady(true))
      .catch((err) => {
        console.warn(err);
        setReady(false);
      });
  }, []);

  // Immediate push
  const handlePushNow = () => {
    sendImmediateNotificationAsync(
      'Button pressed',
      'You pressed “Push Notification”.',
    ).catch(console.warn);
  };

  // Schedule +1 minute
  const handleSchedule = () => {
    const fireAt = new Date(Date.now() + 60_000); // 60 000 ms = 1 min
    scheduleLocalNotificationAsync(
      'Scheduled alert',
      'This fired 1 minute after you tapped!',
      fireAt,
    ).catch(console.warn);
  };

  if (!ready) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Pressable style={styles.button} onPress={handlePushNow}>
        <Text style={styles.text}>Push Notification</Text>
      </Pressable>

      <Pressable style={[styles.button, styles.bottomButton]} onPress={handleSchedule}>
        <Text style={styles.text}>Schedule Notification</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const BUTTON_SIZE = 220;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  button: {
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    borderRadius: BUTTON_SIZE / 2,
    backgroundColor: '#4E7BFA',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  bottomButton: {
    marginTop: 32,
    backgroundColor: '#2E5CF5',
  },
  text: {
    color: 'white',
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
    paddingHorizontal: 12,
  },
});
