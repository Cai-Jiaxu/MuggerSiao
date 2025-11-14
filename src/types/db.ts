// Database types for Supabase tables

export interface Profile {
  id: string;
  created_at: string;
  display_name: string | null;
  settings_json: {
    maxNewPerDay?: number;
    maxReviewsPerDay?: number;
    defaultStudyMode?: string;
  } | null;
}

export interface Deck {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface Card {
  id: string;
  deck_id: string;
  user_id: string;
  front: string;
  back: string;
  extra: string | null;
  tags: string[] | null;
  created_at: string;
  updated_at: string;
}

export interface ReviewState {
  id: string;
  card_id: string;
  user_id: string;
  due_at: string;
  interval_days: number;
  ease_factor: number;
  repetition: number;
  lapse_count: number;
  last_reviewed_at: string | null;
}

export interface ReviewLog {
  id: string;
  card_id: string;
  user_id: string;
  reviewed_at: string;
  quality: number; // 0-5
  time_taken_ms: number | null;
}

// Study-related types
export type Sm2Quality = 0 | 1 | 2 | 3 | 4 | 5;
export type ReviewRating = 'again' | 'hard' | 'good' | 'easy';

export interface Sm2Result extends ReviewState {}

export interface StudyQueueItem {
  card: Card;
  reviewState: ReviewState | null;
  isNew: boolean;
}

export interface UserSettings {
  maxNewPerDay: number;
  maxReviewsPerDay: number;
  defaultStudyMode?: string;
}

