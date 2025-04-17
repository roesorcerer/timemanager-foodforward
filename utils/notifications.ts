import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

/**
 * Call on app start
 * It requests permission, sets the foreground‑display handler,
 * and creates the default Android channel.
 */
export async function initializeNotifications(): Promise<void> {
  // Permissions
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  if (finalStatus !== 'granted') {
    throw new Error('Notification permissions not granted');
  }

  // Foreground behaviour (show, play sound, no badge)
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });

  // Android channel (required on Android 8+)
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Default',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
}

/**
 * Schedule a one‑off local notification.
 * @param title   Notification title
 * @param body    Notification body
 * @param date    When it should fire (Date object, **local device time**)
 * @returns       Notification identifier
 */
export async function scheduleLocalNotificationAsync(
  title: string,
  body: string,
  date: Date,
): Promise<string> {
  return await Notifications.scheduleNotificationAsync({
    content: { title, body, sound: true },
    trigger: date, // exact point‑in‑time trigger
  });
}

/**
 * Show a local notification immediately.
 * @param title   Notification title
 * @param body    Notification body
 * @returns       Notification identifier
 */
export async function sendImmediateNotificationAsync(
  title: string,
  body: string,
): Promise<string> {
  // Using `trigger: null` fires instantly on both iOS & Android.
  return await Notifications.scheduleNotificationAsync({
    content: { title, body, sound: true },
    trigger: null,
  });
}
