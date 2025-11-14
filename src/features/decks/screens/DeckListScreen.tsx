import React, { useState } from 'react';
import { View, StyleSheet, FlatList } from 'react-native';
import { Appbar, FAB, Dialog, TextInput, Button, Portal, Text } from 'react-native-paper';
import { Layout } from '../../../components/Layout';
import { LoadingState } from '../../../components/LoadingState';
import { ErrorState } from '../../../components/ErrorState';
import { useDecks, useCreateDeck } from '../hooks/useDecks';
import { DeckCard } from '../components/DeckCard';
import { useDeckStats } from '../hooks/useDeckStats';

export const DeckListScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { data: decks, isLoading, error, refetch } = useDecks();
  const createDeck = useCreateDeck();
  const [showDialog, setShowDialog] = useState(false);
  const [deckName, setDeckName] = useState('');
  const [deckDescription, setDeckDescription] = useState('');

  const handleCreateDeck = async () => {
    if (!deckName.trim()) return;

    try {
      await createDeck.mutateAsync({
        name: deckName.trim(),
        description: deckDescription.trim() || undefined,
      });
      setShowDialog(false);
      setDeckName('');
      setDeckDescription('');
    } catch (err) {
      console.error('Error creating deck:', err);
    }
  };

  if (isLoading) {
    return <LoadingState message="Loading decks..." />;
  }

  if (error) {
    return <ErrorState message="Failed to load decks" onRetry={refetch} />;
  }

  return (
    <Layout>
      <Appbar.Header>
        <Appbar.Content title="MuggerSiao" subtitle="Your Decks" />
      </Appbar.Header>

      <View style={styles.container}>
        {decks && decks.length > 0 ? (
          <FlatList
            data={decks}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <DeckCard
                deck={item}
                onPress={() => navigation.navigate('DeckDetail', { deckId: item.id })}
                stats={undefined} // Could load stats here if needed
              />
            )}
            contentContainerStyle={styles.list}
          />
        ) : (
          <View style={styles.empty}>
            <Text variant="bodyLarge" style={styles.emptyText}>
              No decks yet. Create your first deck!
            </Text>
          </View>
        )}

        <FAB
          icon="folder-plus"
          style={styles.fab}
          onPress={() => setShowDialog(true)}
          label="Add Deck"
        />
      </View>

      <Portal>
        <Dialog visible={showDialog} onDismiss={() => setShowDialog(false)}>
          <Dialog.Title>Create New Deck</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="Deck Name"
              value={deckName}
              onChangeText={setDeckName}
              mode="outlined"
              style={styles.input}
              autoFocus
            />
            <TextInput
              label="Description (optional)"
              value={deckDescription}
              onChangeText={setDeckDescription}
              mode="outlined"
              style={styles.input}
              multiline
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowDialog(false)}>Cancel</Button>
            <Button
              onPress={handleCreateDeck}
              loading={createDeck.isPending}
              disabled={!deckName.trim()}
              icon="folder-plus"
            >
              Create
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </Layout>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  list: {
    padding: 16,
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
  input: {
    marginBottom: 12,
  },
});

