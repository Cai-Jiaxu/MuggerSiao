import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Appbar, TextInput, Button, Text, Card } from 'react-native-paper';
import { Layout } from '../../../components/Layout';
import { LoadingState } from '../../../components/LoadingState';
import { useAuth } from '../../auth/hooks/useAuth';
import { supabase } from '../../../../lib/supabase';
import { UserSettings } from '../../../types/db';

export const SettingsScreen: React.FC<{ navigation?: any }> = ({ navigation }) => {
  const { profile, user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [maxNewPerDay, setMaxNewPerDay] = useState('15');
  const [maxReviewsPerDay, setMaxReviewsPerDay] = useState('100');

  useEffect(() => {
    if (profile?.settings_json) {
      setMaxNewPerDay(String(profile.settings_json.maxNewPerDay || 15));
      setMaxReviewsPerDay(String(profile.settings_json.maxReviewsPerDay || 100));
    }
  }, [profile]);

  if (loading) {
    return <LoadingState message="Loading settings..." />;
  }

  const handleSave = async () => {
    if (!user) return;

    const settings: UserSettings = {
      maxNewPerDay: parseInt(maxNewPerDay, 10) || 15,
      maxReviewsPerDay: parseInt(maxReviewsPerDay, 10) || 100,
    };

    setSaving(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ settings_json: settings })
        .eq('id', user.id);

      if (error) throw error;
    } catch (err) {
      console.error('Error saving settings:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleExport = async () => {
    if (!user) return;

    try {
      // Fetch all user data
      const [decksResult, cardsResult, reviewStatesResult, reviewLogsResult] = await Promise.all([
        supabase.from('decks').select('*').eq('user_id', user.id),
        supabase.from('cards').select('*').eq('user_id', user.id),
        supabase.from('review_states').select('*').eq('user_id', user.id),
        supabase.from('review_logs').select('*').eq('user_id', user.id),
      ]);

      const exportData = {
        exportedAt: new Date().toISOString(),
        decks: decksResult.data || [],
        cards: cardsResult.data || [],
        reviewStates: reviewStatesResult.data || [],
        reviewLogs: reviewLogsResult.data || [],
      };

      // For now, just log it. In a real app, you'd use a file system or share API
      console.log('Export data:', JSON.stringify(exportData, null, 2));
      alert('Data exported! Check console for JSON output.');
    } catch (err) {
      console.error('Error exporting data:', err);
      alert('Failed to export data');
    }
  };

  return (
    <Layout>
      <Appbar.Header>
        <Appbar.Content title="Settings" />
      </Appbar.Header>

      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Card style={styles.card} mode="elevated">
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Study Limits
            </Text>

            <TextInput
              label="Max New Cards Per Day"
              value={maxNewPerDay}
              onChangeText={setMaxNewPerDay}
              mode="outlined"
              keyboardType="number-pad"
              style={styles.input}
            />

            <TextInput
              label="Max Reviews Per Day"
              value={maxReviewsPerDay}
              onChangeText={setMaxReviewsPerDay}
              mode="outlined"
              keyboardType="number-pad"
              style={styles.input}
            />

            <Button
              mode="contained"
              onPress={handleSave}
              loading={saving}
              style={styles.saveButton}
              icon="content-save"
            >
              Save Settings
            </Button>
          </Card.Content>
        </Card>

        <Card style={styles.card} mode="elevated">
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Data Export
            </Text>
            <Text variant="bodyMedium" style={styles.description}>
              Export all your decks, cards, and review data as JSON.
            </Text>
            <Button mode="outlined" onPress={handleExport} style={styles.exportButton} icon="download">
              Export Data
            </Button>
          </Card.Content>
        </Card>

        {user && (
          <Card style={styles.card} mode="elevated">
            <Card.Content>
              <Text variant="titleMedium" style={styles.sectionTitle}>
                Account
              </Text>
              <Text variant="bodyMedium">Email: {user.email}</Text>
              {profile?.display_name && (
                <Text variant="bodyMedium">Name: {profile.display_name}</Text>
              )}
            </Card.Content>
          </Card>
        )}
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
  card: {
    marginBottom: 16,
  },
  sectionTitle: {
    marginBottom: 16,
  },
  input: {
    marginBottom: 16,
  },
  saveButton: {
    marginTop: 8,
  },
  description: {
    marginBottom: 16,
    opacity: 0.7,
  },
  exportButton: {
    marginTop: 8,
  },
});

