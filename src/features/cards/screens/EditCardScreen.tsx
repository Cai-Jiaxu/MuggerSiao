import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Appbar, TextInput, Button, Chip, Text } from 'react-native-paper';
import { Layout } from '../../../components/Layout';
import { LoadingState } from '../../../components/LoadingState';
import { ErrorState } from '../../../components/ErrorState';
import { useCard, useCreateCard, useUpdateCard, useDeleteCard } from '../hooks/useCardsForDeck';

export const EditCardScreen: React.FC<{ route: any; navigation: any }> = ({
  route,
  navigation,
}) => {
  const { cardId, deckId } = route.params;
  const isEditing = !!cardId;

  const { data: card, isLoading } = useCard(cardId || '');
  const createCard = useCreateCard();
  const updateCard = useUpdateCard();
  const deleteCard = useDeleteCard();

  const [front, setFront] = useState('');
  const [back, setBack] = useState('');
  const [extra, setExtra] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>([]);

  useEffect(() => {
    if (card) {
      setFront(card.front);
      setBack(card.back);
      setExtra(card.extra || '');
      setTags(card.tags || []);
    }
  }, [card]);

  if (isEditing && isLoading) {
    return <LoadingState message="Loading card..." />;
  }

  if (isEditing && !card) {
    return <ErrorState message="Card not found" />;
  }

  const handleSave = async () => {
    if (!front.trim() || !back.trim()) {
      return;
    }

    try {
      if (isEditing) {
        await updateCard.mutateAsync({
          id: cardId,
          front: front.trim(),
          back: back.trim(),
          extra: extra.trim() || undefined,
          tags: tags.length > 0 ? tags : undefined,
        });
      } else {
        await createCard.mutateAsync({
          deckId,
          front: front.trim(),
          back: back.trim(),
          extra: extra.trim() || undefined,
          tags: tags.length > 0 ? tags : undefined,
        });
      }
      navigation.goBack();
    } catch (err) {
      console.error('Error saving card:', err);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteCard.mutateAsync(cardId);
      navigation.goBack();
    } catch (err) {
      console.error('Error deleting card:', err);
    }
  };

  const addTag = () => {
    const trimmed = tagInput.trim();
    if (trimmed && !tags.includes(trimmed)) {
      setTags([...tags, trimmed]);
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  return (
    <Layout>
      <Appbar.Header>
        <Appbar.BackAction onPress={() => navigation.goBack()} />
        <Appbar.Content title={isEditing ? 'Edit Card' : 'New Card'} />
        {isEditing && (
          <Appbar.Action icon="delete" onPress={handleDelete} />
        )}
      </Appbar.Header>

      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <TextInput
          label="Front"
          value={front}
          onChangeText={setFront}
          mode="outlined"
          multiline
          style={styles.input}
          placeholder="Question or term"
        />

        <TextInput
          label="Back"
          value={back}
          onChangeText={setBack}
          mode="outlined"
          multiline
          style={styles.input}
          placeholder="Answer or definition"
        />

        <TextInput
          label="Extra Notes (optional)"
          value={extra}
          onChangeText={setExtra}
          mode="outlined"
          multiline
          style={styles.input}
          placeholder="Additional context or examples"
        />

        <View style={styles.tagsSection}>
          <Text variant="labelLarge" style={styles.sectionLabel}>
            Tags
          </Text>
          <View style={styles.tagInputRow}>
            <TextInput
              label="Add tag"
              value={tagInput}
              onChangeText={setTagInput}
              mode="outlined"
              style={styles.tagInput}
              onSubmitEditing={addTag}
              returnKeyType="done"
            />
            <Button mode="contained" onPress={addTag} style={styles.addTagButton} icon="plus-circle">
              Add
            </Button>
          </View>
          {tags.length > 0 && (
            <View style={styles.tagsContainer}>
              {tags.map((tag) => (
                <Chip
                  key={tag}
                  onClose={() => removeTag(tag)}
                  style={styles.chip}
                >
                  {tag}
                </Chip>
              ))}
            </View>
          )}
        </View>

        <Button
          mode="contained"
          onPress={handleSave}
          loading={createCard.isPending || updateCard.isPending}
          disabled={!front.trim() || !back.trim()}
          style={styles.saveButton}
          icon={isEditing ? "content-save" : "note-plus"}
        >
          {isEditing ? 'Save Changes' : 'Create Card'}
        </Button>
      </ScrollView>
    </Layout>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  input: {
    marginBottom: 16,
  },
  tagsSection: {
    marginBottom: 16,
  },
  sectionLabel: {
    marginBottom: 8,
  },
  tagInputRow: {
    flexDirection: 'row',
    marginBottom: 12,
    gap: 8,
  },
  tagInput: {
    flex: 1,
  },
  addTagButton: {
    justifyContent: 'center',
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    marginBottom: 4,
  },
  saveButton: {
    marginTop: 8,
    marginBottom: 32,
  },
});

