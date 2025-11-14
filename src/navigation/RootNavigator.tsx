import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuth } from '../features/auth/hooks/useAuth';
import { LoadingState } from '../components/LoadingState';

// Auth screens
import { LoginScreen } from '../features/auth/screens/LoginScreen';
import { SignupScreen } from '../features/auth/screens/SignupScreen';

// App screens
import { DeckListScreen } from '../features/decks/screens/DeckListScreen';
import { DeckDetailScreen } from '../features/decks/screens/DeckDetailScreen';
import { EditCardScreen } from '../features/cards/screens/EditCardScreen';
import { StudySessionScreen } from '../features/study/screens/StudySessionScreen';
import { SettingsScreen } from '../features/settings/screens/SettingsScreen';

const AuthStack = createNativeStackNavigator();
const AppStack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function HomeTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tab.Screen
        name="Decks"
        component={DeckListScreen}
        options={{
          tabBarLabel: 'Decks',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="folder" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Study"
        component={StudySessionScreen}
        options={{
          tabBarLabel: 'Study',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="book-open-variant" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          tabBarLabel: 'Settings',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="cog" size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

function AppNavigator() {
  return (
    <AppStack.Navigator>
      <AppStack.Screen
        name="HomeTabs"
        component={HomeTabs}
        options={{ headerShown: false }}
      />
      <AppStack.Screen
        name="DeckDetail"
        component={DeckDetailScreen}
        options={{ title: 'Deck Details' }}
      />
      <AppStack.Screen
        name="EditCard"
        component={EditCardScreen}
        options={{ title: 'Edit Card' }}
      />
      <AppStack.Screen
        name="StudySession"
        component={StudySessionScreen}
        options={{ title: 'Study Session' }}
      />
    </AppStack.Navigator>
  );
}

function AuthNavigator() {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="Signup" component={SignupScreen} />
    </AuthStack.Navigator>
  );
}

export function RootNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingState message="Loading..." />;
  }

  return (
    <NavigationContainer>
      {user ? <AppNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
}

