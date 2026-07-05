import { Feather } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React from 'react';
import { StyleSheet } from 'react-native';
import { experienceColors } from '@/components/experience';

const tabs = {
  home: ['首页', 'home'],
  sleep: ['睡眠', 'moon'],
  meditate: ['冥想', 'feather'],
  sounds: ['声音', 'activity'],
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
            left: 14,
            right: 14,
            bottom: 14,
            height: 78,
            paddingTop: 9,
            paddingBottom: 13,
            borderTopWidth: 0,
            borderRadius: 30,
            backgroundColor: 'rgba(5,8,10,0.82)',
            borderWidth: StyleSheet.hairlineWidth,
            borderColor: 'rgba(255,255,255,0.16)',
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
            <Feather name={(item?.[1] || 'circle') as keyof typeof Feather.glyphMap} size={size + 1} color={color} />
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
