import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../../../lib/supabase';
import { StudyQueueItem, UserSettings } from '../../../types/db';
import { useAuth } from '../../auth/hooks/useAuth';

const DEFAULT_SETTINGS: UserSettings = {
  maxNewPerDay: 15,
  maxReviewsPerDay: 100,
};

export function useStudyQueue(deckId: string) {
  const { profile } = useAuth();

  return useQuery({
    queryKey: ['studyQueue', deckId],
    queryFn: async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const settings: UserSettings = profile?.settings_json
        ? { ...DEFAULT_SETTINGS, ...profile.settings_json }
        : DEFAULT_SETTINGS;

      const now = new Date().toISOString();

      // Get all cards in deck first
      const { data: allCards, error: cardsError } = await supabase
        .from('cards')
        .select('*')
        .eq('deck_id', deckId)
        .eq('user_id', user.id);

      if (cardsError) throw cardsError;

      if (!allCards || allCards.length === 0) {
        return [];
      }

      const cardIds = allCards.map((c) => c.id);

      // Get all review states for cards in this deck
      const { data: allReviewStates, error: reviewError } = await supabase
        .from('review_states')
        .select('*')
        .eq('user_id', user.id)
        .in('card_id', cardIds);

      if (reviewError) throw reviewError;

      const reviewedCardIds = new Set(allReviewStates?.map((r) => r.card_id) || []);

      // Get due cards (review_states where due_at <= now)
      const dueReviewStates = (allReviewStates || []).filter(
        (rs) => new Date(rs.due_at) <= new Date(now)
      );
      const dueReviewStatesLimited = dueReviewStates
        .sort((a, b) => new Date(a.due_at).getTime() - new Date(b.due_at).getTime())
        .slice(0, settings.maxReviewsPerDay);

      // Get new cards (cards without review_states)
      const newCards = allCards.filter((c) => !reviewedCardIds.has(c.id));
      const newCardsToAdd = newCards.slice(0, settings.maxNewPerDay);

      // Build queue: due cards first, then new cards
      const queue: StudyQueueItem[] = [];

      // Add due cards
      for (const reviewState of dueReviewStatesLimited) {
        const card = allCards.find((c) => c.id === reviewState.card_id);
        if (card) {
          queue.push({
            card,
            reviewState,
            isNew: false,
          });
        }
      }

      // Add new cards
      for (const card of newCardsToAdd) {
        queue.push({
          card,
          reviewState: null,
          isNew: true,
        });
      }

      return queue;
    },
    enabled: !!deckId,
  });
}

