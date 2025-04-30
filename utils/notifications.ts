import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { 
  NotificationTriggerInput, 
  DateTriggerInput 
} from 'expo-notifications';

// Check if we're on web platform
const isWeb = Platform.OS === 'web';

// Web notification function
const sendWebNotification = async (title: string, body: string) => {
  if (!("Notification" in window)) {
    console.warn("This browser does not support desktop notification");
    return;
  }

  try {
    const permission = await Notification.requestPermission();
    if (permission === "granted") {
      new Notification(title, { body });
    }
  } catch (error) {
    console.error("Error sending web notification:", error);
  }
};

/**
 * Call on app start
 * It requests permission, sets the foreground‑display handler,
 * and creates the default Android channel.
 */
export async function initializeNotifications(): Promise<boolean> {
  if (isWeb) {
    if ("Notification" in window) {
      const permission = await Notification.requestPermission();
      return permission === "granted";
    }
    return false;
  } else {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      throw new Error('Permission not granted for notifications');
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
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF231F7C',
      });
    }

    return true;
  }
}

/**
 * Schedule a one‑off local notification.
 * @param title   Notification title
 * @param body    Notification body
 * @param date    When it should fire (Date object, **local device time**)
 * @returns       Notification identifier
 */
export const scheduleNotification = async (
  title: string,
  body: string,
  trigger: Date
) => {
  try {
    if (isWeb) {
      await sendWebNotification(title, body);
      return true;
    }

    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
      },
      trigger: {
        date: trigger,
        type: 'date'  // Add this to specify it's a date trigger
      } as DateTriggerInput,
    });
    return true;
  } catch (error) {
    console.error('Error scheduling notification:', error);
    return false;
  }
};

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
  if (isWeb) {
    await sendWebNotification(title, body);
    return 'web-notification';
  }

  return await Notifications.scheduleNotificationAsync({
    content: { 
      title, 
      body, 
      sound: true 
    },
    trigger: null,
  });
}

export async function sendShiftNotification(userId: string, title: string, body: string) {
  if (isWeb) {
    await sendWebNotification(title, body);
  } else {
    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data: { userId },
      },
      trigger: null, // For immediate notifications
    });
  }
}

export const cancelAllNotifications = async () => {
  if (Platform.OS !== 'web') {
    await Notifications.cancelAllScheduledNotificationsAsync();
  }
};