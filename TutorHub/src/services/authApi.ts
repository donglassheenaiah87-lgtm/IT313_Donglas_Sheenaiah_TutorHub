import type { Session } from '@supabase/supabase-js';
import {
  isSupabaseConfigured,
  requireSupabase,
  SUPABASE_CONFIG_ERROR_MESSAGE,
} from '@/services/supabase';

function mapAuthError(rawMessage: string): string {
  if (__DEV__) {
    console.warn('Supabase auth error:', rawMessage);
  }
  const message = rawMessage.toLowerCase();

  if (message.includes('invalid login credentials')) {
    return 'Wrong email or password.';
  }
  if (message.includes('email not confirmed')) {
    return 'Please confirm your email address before signing in.';
  }
  if (
    message.includes('sending confirmation email') ||
    message.includes('confirmation email')
  ) {
    return 'Could not send confirmation email. Turn off "Confirm email" in Supabase Auth settings and try again.';
  }
  if (
    message.includes('already registered') ||
    message.includes('already exists')
  ) {
    return 'An account with this email already exists.';
  }
  if (
    message.includes('signups not allowed') ||
    message.includes('signup is disabled') ||
    message.includes('email signups are disabled')
  ) {
    return 'Email signups are disabled in Supabase.';
  }
  if (
    (message.includes('password') && message.includes('6')) ||
    message.includes('weak password')
  ) {
    return 'Password must be at least 6 characters long.';
  }
  if (message.includes('invalid') && message.includes('email')) {
    return 'Please enter a valid email address.';
  }
  if (message.includes('api key') || message.includes('invalid jwt')) {
    return 'Invalid Supabase API key. Check EXPO_PUBLIC_SUPABASE_ANON_KEY in .env.';
  }
  if (message.includes('rate limit') || message.includes('too many requests')) {
    return 'Too many attempts. Please wait a moment and try again.';
  }
  if (
    message.includes('network') ||
    message.includes('fetch') ||
    message.includes('failed to fetch')
  ) {
    return 'Unable to connect. Check your internet connection and try again.';
  }
  if (message.includes('not connected to supabase')) {
    return SUPABASE_CONFIG_ERROR_MESSAGE;
  }

  return 'Something went wrong. Please check your details and try again.';
}

export async function signInWithEmail(
  email: string,
  password: string,
): Promise<Session | null> {
  if (!isSupabaseConfigured) {
    throw new Error(SUPABASE_CONFIG_ERROR_MESSAGE);
  }
  const client = requireSupabase();
  const { data, error } = await client.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error) {
    throw new Error(mapAuthError(error.message));
  }

  return data.session;
}

export type SignUpResult = {
  session: Session | null;
  needsEmailConfirmation: boolean;
};

export async function signUpWithEmail(
  email: string,
  password: string,
): Promise<SignUpResult> {
  if (!isSupabaseConfigured) {
    throw new Error(SUPABASE_CONFIG_ERROR_MESSAGE);
  }
  const client = requireSupabase();
  const { data, error } = await client.auth.signUp({
    email: email.trim(),
    password,
  });

  if (error) {
    throw new Error(mapAuthError(error.message));
  }

  return {
    session: data.session,
    needsEmailConfirmation: !data.session,
  };
}

export async function signOutAccount(): Promise<void> {
  if (!isSupabaseConfigured) {
    return;
  }
  const client = requireSupabase();
  const { error } = await client.auth.signOut();

  if (error) {
    throw new Error(mapAuthError(error.message));
  }
}
