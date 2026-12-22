export type Category =
  | 'Programming'
  | 'Math'
  | 'Science'
  | 'Languages'
  | 'Business';

export type FilterCategory = 'All' | Category;

export type Day = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat';

export const CATEGORIES: readonly Category[] = [
  'Programming',
  'Math',
  'Science',
  'Languages',
  'Business',
] as const;

export const FILTER_CATEGORIES: readonly FilterCategory[] = [
  'All',
  ...CATEGORIES,
] as const;

export type TutorSession = {
  id: number;
  subject: string;
  tutor: string;
  category: Category;
  description: string;
  day: Day;
  start_time: string;
  end_time: string;
  room: string;
  lat: number;
  lng: number;
  seats: number;
  color: string;
};

export type Booking = {
  id: number;
  user_id: string;
  session_id: number;
  student_id: string;
  topic: string;
  checked_in: boolean;
  created_at: string;
};

export type BookingInput = {
  session_id: number;
  student_id: string;
  topic: string;
};
