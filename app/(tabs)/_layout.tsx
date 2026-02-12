import React from 'react';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Tabs } from 'expo-router';
import { Colors } from '@/src/constants';

function TabBarIcon(props: {
  name: React.ComponentProps<typeof FontAwesome>['name'];
  color: string;
}) {
  return <FontAwesome size={22} style={{ marginBottom: -2 }} {...props} />;
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textLight,
        tabBarStyle: {
          backgroundColor: Colors.white,
          borderTopColor: Colors.border,
          height: 85,
          paddingBottom: 28,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '500',
        },
        headerStyle: {
          backgroundColor: Colors.white,
        },
        headerTitleStyle: {
          fontWeight: '600',
          color: Colors.text,
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: 'Trang chu',
          tabBarIcon: ({ color }) => <TabBarIcon name="home" color={color} />,
          headerTitle: 'GreenFlow',
          headerTitleStyle: {
            fontWeight: '700',
            color: Colors.primary,
            fontSize: 20,
          },
        }}
      />
      <Tabs.Screen
        name="my-rides"
        options={{
          title: 'Chuyen di',
          tabBarIcon: ({ color }) => <TabBarIcon name="road" color={color} />,
          headerTitle: 'Chuyen di cua toi',
        }}
      />
      <Tabs.Screen
        name="messages"
        options={{
          title: 'Tin nhan',
          tabBarIcon: ({ color }) => <TabBarIcon name="comments" color={color} />,
          headerTitle: 'Tin nhan',
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Ca nhan',
          tabBarIcon: ({ color }) => <TabBarIcon name="user" color={color} />,
          headerTitle: 'Ca nhan',
        }}
      />
    </Tabs>
  );
}
