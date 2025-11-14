import React from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { Card, Text } from 'react-native-paper';
import { Deck } from '../../../types/db';

interface DeckCardProps {
  deck: Deck;
  onPress: () => void;
  stats?: {
    totalCards: number;
    dueCards: number;
  };
}

export const DeckCard: React.FC<DeckCardProps> = ({ deck, onPress, stats }) => {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
      <Card style={styles.card} mode="elevated">
        <Card.Content>
          <Text variant="titleLarge" style={styles.title}>
            {deck.name}
          </Text>
          {deck.description && (
            <Text variant="bodyMedium" style={styles.description}>
              {deck.description}
            </Text>
          )}
          {stats && (
            <Text variant="bodySmall" style={styles.stats}>
              {stats.totalCards} cards • {stats.dueCards} due
            </Text>
          )}
        </Card.Content>
      </Card>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    marginBottom: 12,
  },
  title: {
    marginBottom: 4,
  },
  description: {
    marginBottom: 8,
    opacity: 0.7,
  },
  stats: {
    opacity: 0.6,
  },
});


