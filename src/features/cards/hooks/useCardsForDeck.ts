import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../../../../lib/supabase';
import { Card } from '../../../types/db';

export function useCardsForDeck(deckId: string) {
  return useQuery({
    queryKey: ['cards', deckId],
    queryFn: async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('cards')
        .select('*')
        .eq('deck_id', deckId)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as Card[];
    },
    enabled: !!deckId,
  });
}

export function useCard(cardId: string) {
  return useQuery({
    queryKey: ['card', cardId],
    queryFn: async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('cards')
        .select('*')
        .eq('id', cardId)
        .eq('user_id', user.id)
        .single();

      if (error) throw error;
      return data as Card;
    },
    enabled: !!cardId,
  });
}

export function useCreateCard() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      deckId,
      front,
      back,
      extra,
      tags,
    }: {
      deckId: string;
      front: string;
      back: string;
      extra?: string;
      tags?: string[];
    }) => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('cards')
        .insert({
          deck_id: deckId,
          user_id: user.id,
          front,
          back,
          extra: extra || null,
          tags: tags || null,
        })
        .select()
        .single();

      if (error) throw error;
      return data as Card;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['cards', variables.deckId] });
      queryClient.invalidateQueries({ queryKey: ['deckStats', variables.deckId] });
    },
  });
}

export function useUpdateCard() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      front,
      back,
      extra,
      tags,
    }: {
      id: string;
      front: string;
      back: string;
      extra?: string;
      tags?: string[];
    }) => {
      const { data: card } = await supabase
        .from('cards')
        .select('deck_id')
        .eq('id', id)
        .single();

      const { data, error } = await supabase
        .from('cards')
        .update({
          front,
          back,
          extra: extra || null,
          tags: tags || null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return { card: data as Card, deckId: card?.deck_id };
    },
    onSuccess: (result) => {
      if (result.deckId) {
        queryClient.invalidateQueries({ queryKey: ['cards', result.deckId] });
        queryClient.invalidateQueries({ queryKey: ['deckStats', result.deckId] });
      }
      queryClient.invalidateQueries({ queryKey: ['card', result.card.id] });
    },
  });
}

export function useDeleteCard() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { data: card } = await supabase
        .from('cards')
        .select('deck_id')
        .eq('id', id)
        .single();

      const { error } = await supabase.from('cards').delete().eq('id', id);
      if (error) throw error;
      return card?.deck_id;
    },
    onSuccess: (deckId) => {
      if (deckId) {
        queryClient.invalidateQueries({ queryKey: ['cards', deckId] });
        queryClient.invalidateQueries({ queryKey: ['deckStats', deckId] });
      }
    },
  });
}


