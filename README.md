# MuggerSiao - Flashcard App

A production-ready React Native flashcard app with spaced repetition using the SM-2 algorithm, built with Expo, TypeScript, React Native Paper, and Supabase.

## Features

- ✅ **Authentication**: Email/password sign up and login via Supabase Auth
- ✅ **Deck Management**: Create, view, edit, and delete flashcard decks
- ✅ **Card Management**: Create, edit, and delete flashcards with tags and extra notes
- ✅ **Spaced Repetition**: SM-2 algorithm for optimal learning intervals
- ✅ **Study Sessions**: Interactive study interface with quality ratings (Again/Hard/Good/Easy)
- ✅ **Settings**: Customizable daily limits for new cards and reviews
- ✅ **Material Design 3**: Beautiful UI with React Native Paper components

## Tech Stack

- **React Native** (Expo) + **TypeScript**
- **React Navigation** (Native Stack + Bottom Tabs)
- **TanStack Query** (React Query) for server state management
- **React Native Paper** for Material Design 3 UI
- **Supabase** for backend (PostgreSQL + Auth + Row Level Security)

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to SQL Editor and run the SQL from `supabase-schema.sql`
3. Get your project URL and anon key from Settings > API

### 3. Configure Environment Variables

Create a `.env` file in the root directory:

```env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 4. Run the App

```bash
# Start Expo
npm start

# Run on iOS
npm run ios

# Run on Android
npm run android
```

## Project Structure

```
src/
├── api/              # Supabase client (in lib/)
├── navigation/       # React Navigation setup
├── features/         # Feature-based organization
│   ├── auth/        # Authentication screens & hooks
│   ├── decks/       # Deck management
│   ├── cards/       # Card management
│   ├── study/       # Study session & SM-2 logic
│   └── settings/    # Settings screen
├── components/       # Shared components
├── types/           # TypeScript types
└── theme/           # React Native Paper theme
```

## Database Schema

The app uses the following Supabase tables:

- `profiles` - User profiles with settings
- `decks` - Flashcard decks
- `cards` - Individual flashcards
- `review_states` - SM-2 algorithm state per card
- `review_logs` - Review history for statistics

All tables have Row Level Security (RLS) enabled to ensure users can only access their own data.

## SM-2 Algorithm

The app implements the SM-2 spaced repetition algorithm:

- **Quality Ratings**: Again (1), Hard (3), Good (4), Easy (5)
- **Ease Factor**: Adjusts based on performance (minimum 1.3)
- **Intervals**: Calculated based on repetition count and ease factor
- **Lapse Handling**: Resets interval when quality < 3

## Development Notes

- The app uses React Query for efficient data fetching and caching
- All database operations respect RLS policies
- Material Design 3 theme with purple color scheme (#6750A4)
- TypeScript strict mode enabled for type safety

## Next Steps

Potential enhancements:
- Add icons to bottom tab navigation
- Implement dark mode support
- Add card search and filtering
- Export data to file (currently logs to console)
- Add statistics and progress tracking
- Implement deck sharing
- Add card images/audio support

