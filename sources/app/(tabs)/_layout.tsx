import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React from 'react';
import { colors } from '@/components/ui';

const tabs = {
  home: ['今日', 'home'],
  focus: ['专注', 'timer'],
  sleep: ['睡眠', 'moon'],
  meditate: ['冥想', 'leaf'],
  sounds: ['声音', 'musical-notes'],
  stats: ['统计', 'stats-chart'],
} as const;

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={({ route }) => {
        const item = tabs[route.name as keyof typeof tabs];
        return {
          headerShown: false,
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: '#7A8B99',
          tabBarStyle: {
            height: 74,
            paddingTop: 8,
            paddingBottom: 12,
            borderTopWidth: 0,
            backgroundColor: '#FFFFFF',
          },
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: '800',
          },
          title: item?.[0] || route.name,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name={(item?.[1] || 'ellipse') as keyof typeof Ionicons.glyphMap} size={size} color={color} />
          ),
        };
      }}
    >
      <Tabs.Screen name="home" />
      <Tabs.Screen name="focus" />
      <Tabs.Screen name="sleep" />
      <Tabs.Screen name="meditate" />
      <Tabs.Screen name="sounds" />
      <Tabs.Screen name="stats" />
    </Tabs>
  );
}

