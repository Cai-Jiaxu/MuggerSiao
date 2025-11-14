import React, { useState } from 'react';
import { View, StyleSheet, FlatList } from 'react-native';
import { Appbar, Button, Card, Text, FAB, Menu, IconButton } from 'react-native-paper';
import { Layout } from '../../../components/Layout';
import { LoadingState } from '../../../components/LoadingState';
import { ErrorState } from '../../../components/ErrorState';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../../../lib/supabase';
import { Card as CardType } from '../../../types/db';
import { useDeckStats } from '../hooks/useDeckStats';
import { useDecks, useDeleteDeck } from '../hooks/useDecks';

export const DeckDetailScreen: React.FC<{ route: any; navigation: any }> = ({
  route,
  navigation,
}) => {
  const { deckId } = route.params;
  const [menuVisible, setMenuVisible] = useState(false);
  const deleteDeck = useDeleteDeck();

  const { data: deck, isLoading: deckLoading } = useQuery({
    queryKey: ['deck', deckId],
    queryFn: async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('decks')
        .select('*')
        .eq('id', deckId)
        .eq('user_id', user.id)
        .single();

      if (error) throw error;
      return data;
    },
  });

  const { data: cards, isLoading: cardsLoading, refetch } = useQuery({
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
      return data as CardType[];
    },
  });

  const { data: stats, isLoading: statsLoading } = useDeckStats(deckId);

  const handleDeleteDeck = async () => {
    try {
      await deleteDeck.mutateAsync(deckId);
      navigation.goBack();
    } catch (err) {
      console.error('Error deleting deck:', err);
    }
  };

  if (deckLoading || cardsLoading || statsLoading) {
    return <LoadingState message="Loading deck..." />;
  }

  if (!deck) {
    return <ErrorState message="Deck not found" />;
  }

  return (
    <Layout>
      <Appbar.Header>
        <Appbar.BackAction onPress={() => navigation.goBack()} />
        <Appbar.Content title={deck.name} />
        <Menu
          visible={menuVisible}
          onDismiss={() => setMenuVisible(false)}
          anchor={<Appbar.Action icon="dots-vertical" onPress={() => setMenuVisible(true)} />}
        >
          <Menu.Item onPress={handleDeleteDeck} title="Delete Deck" leadingIcon="delete" />
        </Menu>
      </Appbar.Header>

      <View style={styles.container}>
        <Card style={styles.statsCard} mode="elevated">
          <Card.Content>
            <View style={styles.statsRow}>
              <View style={styles.stat}>
                <Text variant="headlineMedium">{stats?.totalCards || 0}</Text>
                <Text variant="bodySmall">Total Cards</Text>
              </View>
              <View style={styles.stat}>
                <Text variant="headlineMedium">{stats?.dueCards || 0}</Text>
                <Text variant="bodySmall">Due Today</Text>
              </View>
              <View style={styles.stat}>
                <Text variant="headlineMedium">{stats?.newCards || 0}</Text>
                <Text variant="bodySmall">New Cards</Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        <View style={styles.actions}>
          <Button
            mode="contained"
            icon="book-open-variant"
            onPress={() => navigation.navigate('StudySession', { deckId })}
            style={styles.button}
          >
            Study Now
          </Button>
        </View>

        <Text variant="titleMedium" style={styles.sectionTitle}>
          Cards
        </Text>

        {cards && cards.length > 0 ? (
          <FlatList
            data={cards}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <Card style={styles.card} mode="outlined">
                <Card.Content>
                  <Text variant="bodyLarge">{item.front}</Text>
                  <View style={styles.cardActions}>
                    <IconButton
                      icon="pencil"
                      size={20}
                      onPress={() =>
                        navigation.navigate('EditCard', { cardId: item.id, deckId })
                      }
                    />
                  </View>
                </Card.Content>
              </Card>
            )}
            contentContainerStyle={styles.list}
          />
        ) : (
          <View style={styles.empty}>
            <Text variant="bodyMedium" style={styles.emptyText}>
              No cards yet. Add your first card!
            </Text>
          </View>
        )}

        <FAB
          icon="note-plus"
          style={styles.fab}
          onPress={() => navigation.navigate('EditCard', { deckId })}
          label="Add Card"
        />
      </View>
    </Layout>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  statsCard: {
    marginBottom: 16,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  stat: {
    alignItems: 'center',
  },
  actions: {
    marginBottom: 16,
  },
  button: {
    marginBottom: 8,
  },
  sectionTitle: {
    marginBottom: 12,
  },
  list: {
    paddingBottom: 80,
  },
  card: {
    marginBottom: 8,
  },
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 8,
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    textAlign: 'center',
    opacity: 0.6,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
  },
});

export default DeckDetailScreen;

