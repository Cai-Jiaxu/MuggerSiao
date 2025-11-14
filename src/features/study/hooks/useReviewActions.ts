import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../../../../lib/supabase';
import { ReviewRating } from '../../../types/db';
import { applySm2, ratingToQuality, getInitialReviewState } from '../logic/sm2';

export function useReviewActions() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      cardId,
      rating,
      timeTakenMs,
      currentReviewState,
    }: {
      cardId: string;
      rating: ReviewRating;
      timeTakenMs?: number;
      currentReviewState: any;
    }) => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const quality = ratingToQuality(rating);
      const now = new Date();

      // Get or create review state
      let reviewState = currentReviewState;

      if (!reviewState) {
        // Create initial review state
        const initial = getInitialReviewState(cardId, user.id);
        const { data, error } = await supabase
          .from('review_states')
          .insert(initial)
          .select()
          .single();

        if (error) throw error;
        reviewState = data;
      }

      // Apply SM-2 algorithm
      const updated = applySm2(reviewState, quality, now);

      // Update review_states
      const { error: updateError } = await supabase
        .from('review_states')
        .update({
          due_at: updated.due_at,
          interval_days: updated.interval_days,
          ease_factor: updated.ease_factor,
          repetition: updated.repetition,
          lapse_count: updated.lapse_count,
          last_reviewed_at: updated.last_reviewed_at,
        })
        .eq('id', reviewState.id);

      if (updateError) throw updateError;

      // Log the review
      const { error: logError } = await supabase.from('review_logs').insert({
        card_id: cardId,
        user_id: user.id,
        reviewed_at: now.toISOString(),
        quality,
        time_taken_ms: timeTakenMs || null,
      });

      if (logError) throw logError;

      return updated;
    },
    onSuccess: (_, variables) => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['studyQueue'] });
      queryClient.invalidateQueries({ queryKey: ['deckStats'] });
    },
  });
}


