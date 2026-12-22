import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  Alert,
  Image,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { PrimaryButton } from '@/components/PrimaryButton';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { useBookings } from '@/hooks/useBookings';
import { signOutAccount } from '@/services/authApi';
import {
  pickProfilePhotoFromLibrary,
  takeProfilePhotoWithCamera,
  type PhotoResult,
} from '@/services/device';
import { useProfileStore } from '@/store/useProfileStore';

export function ProfileScreen() {
  const { session } = useAuth();
  const { colors, isDark, toggleTheme } = useTheme();
  const { data: bookings = [] } = useBookings();

  // F12: Read profile photo URI via selector.
  const photoUri = useProfileStore((state) => state.photoUri);
  const setPhotoUri = useProfileStore((state) => state.setPhotoUri);

  const [permissionNotice, setPermissionNotice] = useState<{
    text: string;
    blocked: boolean;
  } | null>(null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const totalBookings = bookings.length;
  const checkedInCount = bookings.filter((item) => item.checked_in).length;
  const userEmail = session?.user?.email ?? 'Signed-in Student';

  const applyPhotoResult = (source: string, result: PhotoResult) => {
    if (result.status === 'picked') {
      setPhotoUri(result.uri);
      setPermissionNotice(null);
      return;
    }
    if (result.status === 'canceled') {
      return;
    }
    if (result.status === 'denied') {
      setPermissionNotice({
        text: `${source} permission denied. Please allow it when prompted to update your photo.`,
        blocked: false,
      });
      return;
    }
    setPermissionNotice({
      text: `${source} permission is blocked. Open Settings to allow it.`,
      blocked: true,
    });
  };

  const handleChoosePhoto = async () => {
    setPhotoBusy(true);
    try {
      const result = await pickProfilePhotoFromLibrary();
      applyPhotoResult('Photo library', result);
    } catch {
      setPermissionNotice({
        text: 'Could not open your photo library right now.',
        blocked: false,
      });
    } finally {
      setPhotoBusy(false);
    }
  };

  const handleTakePhoto = async () => {
    setPhotoBusy(true);
    try {
      const result = await takeProfilePhotoWithCamera();
      applyPhotoResult('Camera', result);
    } catch {
      setPermissionNotice({
        text: 'Could not open the camera on this device.',
        blocked: false,
      });
    } finally {
      setPhotoBusy(false);
    }
  };

  const handleLogOut = () => {
    Alert.alert('Log out?', 'You will need to sign in again to view bookings.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log out',
        style: 'destructive',
        onPress: () => {
          setSigningOut(true);
          void signOutAccount()
            .catch((err) => {
              Alert.alert(
                'Could not log out',
                err instanceof Error ? err.message : 'Please try again.',
              );
            })
            .finally(() => {
              setSigningOut(false);
            });
        },
      },
    ]);
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.scrollContent}
    >
      <View
        style={[
          styles.profileCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View
          style={[
            styles.avatarWrap,
            {
              backgroundColor: colors.surfaceMuted,
              borderColor: colors.border,
            },
          ]}
        >
          {photoUri ? (
            <Image
              source={{ uri: photoUri }}
              style={styles.avatarImage}
              accessibilityLabel="Profile photo"
            />
          ) : (
            <Text style={[styles.noPhotoText, { color: colors.textMuted }]}>
              No photo
            </Text>
          )}
        </View>

        <Text style={[styles.emailText, { color: colors.text }]}>
          {userEmail}
        </Text>
        <Text style={[styles.statsText, { color: colors.textSecondary }]}>
          {totalBookings} {totalBookings === 1 ? 'booking' : 'bookings'} ·{' '}
          {checkedInCount} checked in
        </Text>

        <View style={styles.photoButtons}>
          <PrimaryButton
            title="Choose photo"
            onPress={() => void handleChoosePhoto()}
            disabled={photoBusy}
            style={styles.photoButton}
          />
          <PrimaryButton
            title="Take photo"
            variant="secondary"
            onPress={() => void handleTakePhoto()}
            disabled={photoBusy}
            style={styles.photoButton}
          />
        </View>

        {permissionNotice ? (
          <View
            style={[
              styles.noticeCard,
              {
                backgroundColor: colors.warningBg,
                borderColor: colors.warningBorder,
              },
            ]}
          >
            <Text style={[styles.noticeText, { color: colors.warningText }]}>
              {permissionNotice.text}
            </Text>
            {permissionNotice.blocked ? (
              <Pressable
                onPress={() => void Linking.openSettings()}
                accessibilityRole="button"
                style={styles.settingsLink}
              >
                <Text
                  style={[styles.settingsLinkText, { color: colors.primary }]}
                >
                  Open Settings
                </Text>
              </Pressable>
            ) : null}
          </View>
        ) : null}
      </View>

      <View
        style={[
          styles.settingCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.settingLeft}>
          <Ionicons
            name={isDark ? 'moon' : 'sunny-outline'}
            size={22}
            color={colors.primary}
          />
          <View>
            <Text style={[styles.settingTitle, { color: colors.text }]}>
              Dark Mode
            </Text>
            <Text
              style={[styles.settingSubtitle, { color: colors.textSecondary }]}
            >
              {isDark ? 'Dark theme enabled' : 'Light theme enabled'}
            </Text>
          </View>
        </View>
        <Switch
          value={isDark}
          onValueChange={toggleTheme}
          accessibilityLabel="Toggle dark mode"
          trackColor={{
            false: colors.switchTrackOff,
            true: colors.switchTrackOn,
          }}
          thumbColor="#FFFFFF"
        />
      </View>

      <View
        style={[
          styles.settingCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.statColumn}>
          <Text style={[styles.statNumber, { color: colors.primary }]}>
            {totalBookings}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            Total Bookings
          </Text>
        </View>
        <View
          style={[styles.statDivider, { backgroundColor: colors.border }]}
        />
        <View style={styles.statColumn}>
          <Text style={[styles.statNumber, { color: colors.success }]}>
            {checkedInCount}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            Checked In
          </Text>
        </View>
      </View>

      <Pressable
        onPress={handleLogOut}
        disabled={signingOut}
        accessibilityRole="button"
        style={({ pressed }) => [
          styles.logoutButton,
          {
            backgroundColor: colors.surface,
            borderColor: colors.dangerBorder,
          },
          pressed && styles.logoutPressed,
        ]}
      >
        <Ionicons name="log-out-outline" size={20} color={colors.danger} />
        <Text style={[styles.logoutText, { color: colors.danger }]}>
          {signingOut ? 'Logging out...' : 'Log out'}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  profileCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    alignItems: 'center',
  },
  avatarWrap: {
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 2,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  noPhotoText: {
    fontSize: 13.5,
    fontWeight: '600',
  },
  emailText: {
    fontSize: 16.5,
    fontWeight: '700',
    textAlign: 'center',
  },
  statsText: {
    fontSize: 13.5,
    marginTop: 4,
  },
  photoButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 18,
    width: '100%',
  },
  photoButton: {
    flex: 1,
  },
  noticeCard: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginTop: 14,
    width: '100%',
  },
  noticeText: {
    fontSize: 12.5,
    lineHeight: 18,
    fontWeight: '600',
  },
  settingsLink: {
    marginTop: 8,
    alignSelf: 'flex-start',
  },
  settingsLinkText: {
    fontSize: 13,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
  settingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    marginTop: 14,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  settingTitle: {
    fontSize: 15.5,
    fontWeight: '700',
  },
  settingSubtitle: {
    fontSize: 12.5,
    marginTop: 1,
  },
  statColumn: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '800',
  },
  statLabel: {
    fontSize: 12.5,
    fontWeight: '600',
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 36,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 14,
    marginTop: 18,
  },
  logoutPressed: {
    opacity: 0.75,
  },
  logoutText: {
    fontSize: 15,
    fontWeight: '700',
  },
});
