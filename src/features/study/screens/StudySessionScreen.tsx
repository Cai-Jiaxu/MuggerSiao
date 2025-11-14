import React, { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Appbar, Card, Text, Button, Portal, Dialog } from 'react-native-paper';
import { Layout } from '../../../components/Layout';
import { LoadingState } from '../../../components/LoadingState';
import { ErrorState } from '../../../components/ErrorState';
import { useStudyQueue } from '../hooks/useStudyQueue';
import { useReviewActions } from '../hooks/useReviewActions';
import { ReviewRating } from '../../../types/db';

export const StudySessionScreen: React.FC<{ route?: any; navigation?: any }> = ({
  route,
  navigation,
}) => {
  const deckId = route?.params?.deckId;
  const { data: queue, isLoading, error, refetch } = useStudyQueue(deckId || '');
  const reviewAction = useReviewActions();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [showCompleteDialog, setShowCompleteDialog] = useState(false);

  if (!deckId) {
    return (
      <Layout>
        <View style={styles.container}>
          <Text variant="bodyLarge" style={styles.message}>
            Select a deck to study from the Decks tab.
          </Text>
        </View>
      </Layout>
    );
  }

  if (isLoading) {
    return <LoadingState message="Loading study session..." />;
  }

  if (error) {
    return <ErrorState message="Failed to load study session" onRetry={refetch} />;
  }

  if (!queue || queue.length === 0) {
    return (
      <Layout>
        <Appbar.Header>
          <Appbar.Content title="Study Session" />
        </Appbar.Header>
        <View style={styles.container}>
          <Text variant="headlineSmall" style={styles.message}>
            🎉 All done!
          </Text>
          <Text variant="bodyLarge" style={styles.subMessage}>
            You've completed all cards for today.
          </Text>
        </View>
      </Layout>
    );
  }

  const currentCard = queue[currentIndex];
  const progress = `${currentIndex + 1} / ${queue.length}`;

  const handleRating = async (rating: ReviewRating) => {
    if (!currentCard) return;

    try {
      await reviewAction.mutateAsync({
        cardId: currentCard.card.id,
        rating,
        currentReviewState: currentCard.reviewState,
      });

      // Move to next card
      if (currentIndex < queue.length - 1) {
        setCurrentIndex(currentIndex + 1);
        setShowAnswer(false);
      } else {
        // Session complete
        setShowCompleteDialog(true);
      }
    } catch (err) {
      console.error('Error recording review:', err);
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setShowAnswer(false);
    setShowCompleteDialog(false);
    refetch();
  };

  return (
    <Layout>
      <Appbar.Header>
        {navigation && <Appbar.BackAction onPress={() => navigation.goBack()} />}
        <Appbar.Content title="Study Session" subtitle={progress} />
      </Appbar.Header>

      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Card style={styles.card} mode="elevated">
          <Card.Content>
            <View style={styles.cardHeader}>
              <Text variant="labelSmall" style={styles.cardLabel}>
                {currentCard.isNew ? 'NEW' : 'REVIEW'}
              </Text>
              <Text variant="labelSmall">{progress}</Text>
            </View>

            <Text variant="headlineSmall" style={styles.frontText}>
              {currentCard.card.front}
            </Text>

            {showAnswer && (
              <View style={styles.answerSection}>
                <View style={styles.divider} />
                <Text variant="titleMedium" style={styles.answerLabel}>
                  Answer:
                </Text>
                <Text variant="bodyLarge" style={styles.backText}>
                  {currentCard.card.back}
                </Text>
                {currentCard.card.extra && (
                  <Text variant="bodyMedium" style={styles.extraText}>
                    {currentCard.card.extra}
                  </Text>
                )}

                <View style={styles.ratingButtons}>
                  <Button
                    mode="outlined"
                    onPress={() => handleRating('again')}
                    style={styles.ratingButton}
                    textColor="#BA1A1A"
                    icon="refresh"
                  >
                    Again
                  </Button>
                  <Button
                    mode="outlined"
                    onPress={() => handleRating('hard')}
                    style={styles.ratingButton}
                    icon="alert-circle"
                  >
                    Hard
                  </Button>
                  <Button
                    mode="contained"
                    onPress={() => handleRating('good')}
                    style={styles.ratingButton}
                    icon="check-circle"
                  >
                    Good
                  </Button>
                  <Button
                    mode="contained"
                    onPress={() => handleRating('easy')}
                    style={styles.ratingButton}
                    icon="star"
                  >
                    Easy
                  </Button>
                </View>
              </View>
            )}

            {!showAnswer && (
              <Button
                mode="contained"
                onPress={() => setShowAnswer(true)}
                style={styles.showButton}
                icon="eye"
              >
                Show Answer
              </Button>
            )}
          </Card.Content>
        </Card>
      </ScrollView>

      <Portal>
        <Dialog visible={showCompleteDialog} onDismiss={() => setShowCompleteDialog(false)}>
          <Dialog.Title>Session Complete! 🎉</Dialog.Title>
          <Dialog.Content>
            <Text>You've completed all cards in this session.</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => navigation?.goBack()}>Done</Button>
            <Button mode="contained" onPress={handleRestart} icon="refresh">
              Study Again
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
  content: {
    padding: 16,
  },
  message: {
    textAlign: 'center',
    marginTop: 32,
  },
  subMessage: {
    textAlign: 'center',
    marginTop: 16,
    opacity: 0.7,
  },
  card: {
    marginBottom: 16,
    minHeight: 300,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  cardLabel: {
    opacity: 0.6,
  },
  frontText: {
    marginBottom: 24,
    textAlign: 'center',
  },
  answerSection: {
    marginTop: 16,
  },
  divider: {
    height: 1,
    backgroundColor: '#E7E0EC',
    marginBottom: 16,
  },
  answerLabel: {
    marginBottom: 8,
    opacity: 0.7,
  },
  backText: {
    marginBottom: 16,
    textAlign: 'center',
  },
  extraText: {
    marginBottom: 24,
    opacity: 0.7,
    fontStyle: 'italic',
  },
  ratingButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 16,
  },
  ratingButton: {
    flex: 1,
    minWidth: '45%',
  },
  showButton: {
    marginTop: 24,
  },
});

