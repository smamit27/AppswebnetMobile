import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useColorScheme, Text } from 'react-native';
import { Tabs } from 'expo-router';
import { Colors } from '@/constants/theme';

export default function TabLayout() {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];

  return (
    <ThemeProvider value={scheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Tabs screenOptions={{
        tabBarActiveTintColor: colors.text,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.background,
          borderTopWidth: 1,
          borderTopColor: colors.backgroundElement,
        },
        headerShown: false,
      }}>
        <Tabs.Screen
          name="index"
          options={{
            title: 'Home',
            tabBarIcon: ({ focused }) => <Text style={{ fontSize: 20 }}>{focused ? '🏠' : '🏡'}</Text>,
          }}
        />
        <Tabs.Screen
          name="finance"
          options={{
            title: 'Finance',
            tabBarIcon: ({ focused }) => <Text style={{ fontSize: 20 }}>{focused ? '💰' : '💵'}</Text>,
          }}
        />
        <Tabs.Screen
          name="gym"
          options={{
            title: 'Gym & Diet',
            tabBarIcon: ({ focused }) => <Text style={{ fontSize: 20 }}>{focused ? '🏋️‍♂️' : '🥗'}</Text>,
          }}
        />
        <Tabs.Screen
          name="amishi"
          options={{
            title: 'Amishi',
            tabBarIcon: ({ focused }) => <Text style={{ fontSize: 20 }}>{focused ? '🌟' : '👧'}</Text>,
          }}
        />
        <Tabs.Screen
          name="family"
          options={{
            title: 'Family',
            tabBarIcon: ({ focused }) => <Text style={{ fontSize: 20 }}>{focused ? '📅' : '🧹'}</Text>,
          }}
        />
      </Tabs>
    </ThemeProvider>
  );
}
