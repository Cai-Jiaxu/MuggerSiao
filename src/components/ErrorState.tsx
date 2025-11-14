import React from 'react';
import { View } from 'react-native';
import { Text, Button } from 'react-native-paper';

interface ErrorStateProps {
  message: string;
  onRetry?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({ message, onRetry }) => {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16, padding: 16 }}>
      <Text variant="bodyLarge" style={{ textAlign: 'center' }}>
        {message}
      </Text>
      {onRetry && (
        <Button mode="contained" onPress={onRetry}>
          Retry
        </Button>
      )}
    </View>
  );
};


