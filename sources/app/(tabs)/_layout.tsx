import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React from 'react';
import { experienceColors } from '@/components/experience';

const tabs = {
  home: ['首页', 'home-outline'],
  sleep: ['睡眠', 'moon-outline'],
  meditate: ['冥想', 'leaf-outline'],
  sounds: ['声音', 'pulse-outline'],
} as const;

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={({ route }) => {
        const item = tabs[route.name as keyof typeof tabs];
        return {
          headerShown: false,
          tabBarActiveTintColor: experienceColors.ink,
          tabBarInactiveTintColor: 'rgba(247,248,245,0.48)',
          tabBarStyle: {
            position: 'absolute',
            left: 16,
            right: 16,
            bottom: 10,
            height: 84,
            paddingTop: 10,
            paddingBottom: 16,
            borderTopWidth: 0,
            borderRadius: 32,
            backgroundColor: 'rgba(11,13,15,0.86)',
            borderWidth: 1,
            borderColor: 'rgba(255,255,255,0.12)',
            elevation: 0,
          },
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: '700',
            marginTop: 2,
          },
          tabBarItemStyle: {
            borderRadius: 24,
          },
          title: item?.[0] || route.name,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name={(item?.[1] || 'ellipse-outline') as keyof typeof Ionicons.glyphMap} size={size + 2} color={color} />
          ),
        };
      }}
    >
      <Tabs.Screen name="home" />
      <Tabs.Screen name="sleep" />
      <Tabs.Screen name="meditate" />
      <Tabs.Screen name="sounds" />
      <Tabs.Screen name="focus" options={{ href: null }} />
      <Tabs.Screen name="stats" options={{ href: null }} />
    </Tabs>
  );
}
