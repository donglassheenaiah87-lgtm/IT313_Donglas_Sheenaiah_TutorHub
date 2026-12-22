import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FormField } from '@/components/FormField';
import { PrimaryButton } from '@/components/PrimaryButton';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import type { AuthStackParamList } from '@/navigation/types';
import { signInWithEmail } from '@/services/authApi';
import { SUPABASE_CONFIG_ERROR_MESSAGE } from '@/services/supabase';
import { validateEmail } from '@/utils/format';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const { isConfigured } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async () => {
    setEmailError(null);
    setPasswordError(null);
    setFormError(null);

    let hasError = false;
    if (!validateEmail(email)) {
      setEmailError('Enter a valid email address.');
      hasError = true;
    }
    if (password.length < 6) {
      setPasswordError('Password must be at least 6 characters.');
      hasError = true;
    }
    if (hasError) {
      return;
    }

    setSubmitting(true);
    try {
      await signInWithEmail(email, password);
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : 'Wrong email or password.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.brandBlock}>
            <View
              style={[styles.logoCircle, { backgroundColor: colors.primary }]}
            >
              <Ionicons name="school" size={34} color="#FFFFFF" />
            </View>
            <Text style={[styles.appName, { color: colors.text }]}>
              TutorHub
            </Text>
            <Text style={[styles.tagline, { color: colors.textSecondary }]}>
              Sign in to book a peer tutor at Villanueva Campus.
            </Text>
          </View>

          {!isConfigured ? (
            <View
              style={[
                styles.noticeBox,
                {
                  backgroundColor: colors.warningBg,
                  borderColor: colors.warningBorder,
                },
              ]}
            >
              <Ionicons
                name="warning-outline"
                size={18}
                color={colors.warningText}
              />
              <Text style={[styles.noticeText, { color: colors.warningText }]}>
                {SUPABASE_CONFIG_ERROR_MESSAGE}
              </Text>
            </View>
          ) : null}

          <View
            style={[
              styles.card,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
            ]}
          >
            <FormField
              label="Email"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                if (emailError) setEmailError(null);
                if (formError) setFormError(null);
              }}
              placeholder="you@ustp.edu.ph"
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              textContentType="emailAddress"
              error={emailError}
            />

            <View>
              <FormField
                label="Password"
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (passwordError) setPasswordError(null);
                  if (formError) setFormError(null);
                }}
                placeholder="Enter your password"
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                textContentType="password"
                error={passwordError}
                style={styles.passwordInput}
              />
              <Pressable
                onPress={() => setShowPassword((prev) => !prev)}
                accessibilityRole="button"
                accessibilityLabel={
                  showPassword ? 'Hide password' : 'Show password'
                }
                style={styles.eyeButton}
              >
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color={colors.textMuted}
                />
              </Pressable>
            </View>

            {formError ? (
              <View
                style={[
                  styles.errorBanner,
                  {
                    backgroundColor: colors.dangerBg,
                    borderColor: colors.dangerBorder,
                  },
                ]}
              >
                <Text style={[styles.errorBannerText, { color: colors.danger }]}>
                  {formError}
                </Text>
              </View>
            ) : null}

            <PrimaryButton
              title="Log in"
              onPress={() => void handleLogin()}
              loading={submitting}
              disabled={submitting}
              style={styles.submitButton}
            />
          </View>

          <Pressable
            onPress={() => navigation.navigate('Register')}
            accessibilityRole="button"
            style={styles.linkButton}
          >
            <Text style={[styles.linkText, { color: colors.textSecondary }]}>
              New here?{' '}
              <Text style={[styles.linkBold, { color: colors.primary }]}>
                Create an account
              </Text>
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 22,
    paddingVertical: 32,
  },
  brandBlock: {
    alignItems: 'center',
    marginBottom: 24,
  },
  logoCircle: {
    width: 68,
    height: 68,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  appName: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  tagline: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 4,
  },
  noticeBox: {
    flexDirection: 'row',
    gap: 8,
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginBottom: 14,
  },
  noticeText: {
    flex: 1,
    fontSize: 12.5,
    lineHeight: 18,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
  },
  passwordInput: {
    paddingRight: 44,
  },
  eyeButton: {
    position: 'absolute',
    right: 12,
    top: 38,
    padding: 4,
  },
  errorBanner: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
  },
  errorBannerText: {
    fontSize: 13,
    fontWeight: '600',
  },
  submitButton: {
    marginTop: 4,
  },
  linkButton: {
    alignItems: 'center',
    paddingVertical: 18,
  },
  linkText: {
    fontSize: 14,
  },
  linkBold: {
    fontWeight: '700',
  },
});
