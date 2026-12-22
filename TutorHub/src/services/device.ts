import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

export type PermissionOutcome = 'granted' | 'denied' | 'blocked';

export type PhotoResult =
  | { status: 'picked'; uri: string }
  | { status: 'canceled' }
  | { status: 'denied' }
  | { status: 'blocked' };

export type LocationResult =
  | { status: 'success'; latitude: number; longitude: number }
  | { status: 'denied' }
  | { status: 'blocked' }
  | { status: 'error'; message: string };

export type ReminderResult =
  | { status: 'scheduled'; notificationId: string }
  | { status: 'denied' }
  | { status: 'blocked' };

const REMINDER_CHANNEL_ID = 'tutorhub-reminders';
export const DEFAULT_REMINDER_DELAY_SECONDS = 5;

function toPermissionOutcome(
  granted: boolean,
  canAskAgain: boolean,
): PermissionOutcome {
  if (granted) {
    return 'granted';
  }
  return canAskAgain ? 'denied' : 'blocked';
}

export function configureNotificationHandler(): void {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

async function ensureAndroidNotificationChannel(): Promise<void> {
  if (Platform.OS !== 'android') {
    return;
  }
  await Notifications.setNotificationChannelAsync(REMINDER_CHANNEL_ID, {
    name: 'Session Reminders',
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 250, 250, 250],
    lightColor: '#0F2A56',
  });
}

export async function pickProfilePhotoFromLibrary(): Promise<PhotoResult> {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  const outcome = toPermissionOutcome(
    permission.granted,
    permission.canAskAgain,
  );

  if (outcome !== 'granted') {
    return { status: outcome };
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.8,
  });

  if (result.canceled || !result.assets || result.assets.length === 0) {
    return { status: 'canceled' };
  }

  return { status: 'picked', uri: result.assets[0].uri };
}

export async function takeProfilePhotoWithCamera(): Promise<PhotoResult> {
  const permission = await ImagePicker.requestCameraPermissionsAsync();
  const outcome = toPermissionOutcome(
    permission.granted,
    permission.canAskAgain,
  );

  if (outcome !== 'granted') {
    return { status: outcome };
  }

  const result = await ImagePicker.launchCameraAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.8,
  });

  if (result.canceled || !result.assets || result.assets.length === 0) {
    return { status: 'canceled' };
  }

  return { status: 'picked', uri: result.assets[0].uri };
}

export async function getCurrentLocation(): Promise<LocationResult> {
  const permission = await Location.requestForegroundPermissionsAsync();
  const outcome = toPermissionOutcome(
    permission.granted,
    permission.canAskAgain,
  );

  if (outcome !== 'granted') {
    return { status: outcome };
  }

  try {
    const position = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });
    return {
      status: 'success',
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
    };
  } catch {
    return {
      status: 'error',
      message:
        'Could not determine your current location. Make sure GPS/location services are turned on and try again.',
    };
  }
}

export async function scheduleSessionReminder(
  subject: string,
  room: string,
  delaySeconds: number = DEFAULT_REMINDER_DELAY_SECONDS,
): Promise<ReminderResult> {
  try {
    await ensureAndroidNotificationChannel();
  } catch (err) {
    if (__DEV__) {
      console.warn('Notification channel setup warning:', err);
    }
  }

  const current = await Notifications.getPermissionsAsync();
  let granted = current.granted;
  let canAskAgain = current.canAskAgain;

  if (!granted && canAskAgain) {
    const requested = await Notifications.requestPermissionsAsync();
    granted = requested.granted;
    canAskAgain = requested.canAskAgain;
  }

  const outcome = toPermissionOutcome(granted, canAskAgain);
  if (outcome !== 'granted') {
    return { status: outcome };
  }

  const notificationId = await Notifications.scheduleNotificationAsync({
    content: {
      title: `TutorHub Reminder: ${subject}`,
      body: `Your peer tutoring session is in ${room}.`,
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: delaySeconds,
      repeats: false,
      channelId: Platform.OS === 'android' ? REMINDER_CHANNEL_ID : undefined,
    },
  });

  return { status: 'scheduled', notificationId };
}

export async function cancelSessionReminder(
  notificationId: string,
): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(notificationId);
}
