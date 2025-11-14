import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../../../lib/supabase';

export function useDeckStats(deckId: string) {
  return useQuery({
    queryKey: ['deckStats', deckId],
    queryFn: async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      // Get total cards
      const { count: totalCards, error: cardsError } = await supabase
        .from('cards')
        .select('*', { count: 'exact', head: true })
        .eq('deck_id', deckId)
        .eq('user_id', user.id);

      if (cardsError) throw cardsError;

      // Get cards due today
      const now = new Date().toISOString();
      
      // First get all card IDs in this deck
      const { data: deckCards } = await supabase
        .from('cards')
        .select('id')
        .eq('deck_id', deckId)
        .eq('user_id', user.id);

      const cardIds = deckCards?.map((c) => c.id) || [];
      
      // Then get due review states for those cards
      const { count: dueCards, error: dueError } = cardIds.length > 0
        ? await supabase
            .from('review_states')
            .select('*', { count: 'exact', head: true })
            .eq('user_id', user.id)
            .lte('due_at', now)
            .in('card_id', cardIds)
        : { count: 0, error: null };

      if (dueError) throw dueError;

      // Get new cards (cards without review_states)
      const { data: allCards } = await supabase
        .from('cards')
        .select('id')
        .eq('deck_id', deckId)
        .eq('user_id', user.id);

      const { data: reviewedCards } = await supabase
        .from('review_states')
        .select('card_id')
        .eq('user_id', user.id)
        .in(
          'card_id',
          allCards?.map((c) => c.id) || []
        );

      const reviewedCardIds = new Set(reviewedCards?.map((r) => r.card_id) || []);
      const newCards = (allCards?.filter((c) => !reviewedCardIds.has(c.id)).length || 0);

      return {
        totalCards: totalCards || 0,
        dueCards: dueCards || 0,
        newCards,
      };
    },
    enabled: !!deckId,
  });
}

