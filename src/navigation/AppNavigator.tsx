import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import BookDetailScreen from '../screens/BookDetailScreen';
import BookFormScreen from '../screens/BookFormScreen';
import LibraryScreen from '../screens/LibraryScreen';
import LoansScreen from '../screens/LoansScreen';
import ScanIsbnScreen from '../screens/ScanIsbnScreen';
import StatsScreen from '../screens/StatsScreen';
import { theme } from '../theme/theme';
import type { ScannedBook } from '../types/book';

export type RootStackParamList = {
  MainTabs: undefined;
  BookDetailScreen: { bookId: string };
  BookFormScreen: { bookId?: string; scanned?: ScannedBook } | undefined;
  ScanIsbnScreen: undefined;
};

export type MainTabParamList = {
  LibraryScreen: undefined;
  LoansScreen: undefined;
  StatsScreen: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tabs = createBottomTabNavigator<MainTabParamList>();

function MainTabs() {
  return (
    <Tabs.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.card },
        headerTintColor: theme.colors.text,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.secondaryText,
        tabBarStyle: { backgroundColor: theme.colors.card },
      }}
    >
      <Tabs.Screen
        name="LibraryScreen"
        component={LibraryScreen}
        options={{ title: 'Library', tabBarLabel: 'Library' }}
      />
      <Tabs.Screen
        name="LoansScreen"
        component={LoansScreen}
        options={{ title: 'Loans', tabBarLabel: 'Loans' }}
      />
      <Tabs.Screen
        name="StatsScreen"
        component={StatsScreen}
        options={{ title: 'Statistics', tabBarLabel: 'Stats' }}
      />
    </Tabs.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="MainTabs"
        screenOptions={{
          headerStyle: { backgroundColor: theme.colors.card },
          headerTintColor: theme.colors.text,
          contentStyle: { backgroundColor: theme.colors.background },
        }}
      >
        <Stack.Screen
          name="MainTabs"
          component={MainTabs}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="BookDetailScreen"
          component={BookDetailScreen}
          options={{ title: 'Book details' }}
        />
        <Stack.Screen
          name="BookFormScreen"
          component={BookFormScreen}
          options={{ title: 'Book form' }}
        />
        <Stack.Screen
          name="ScanIsbnScreen"
          component={ScanIsbnScreen}
          options={{ title: 'Scan ISBN' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
