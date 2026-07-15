import React from 'react';
import { Provider } from 'react-redux';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { store } from './src/store/store';

import DashboardScreen from './src/screens/DashboardScreen';
import TradeScreen from './src/screens/TradeScreen';
import PortfolioScreen from './src/screens/PortfolioScreen';
import AIScreen from './src/screens/AIScreen';
import MarketScreen from './src/screens/MarketScreen';

const Tab = createBottomTabNavigator();

const COLORS = {
  bg: '#0B1220',
  panel: '#111B2E',
  border: '#1E2D45',
  green: '#00C076',
  red: '#FF4D4F',
  textPrimary: '#E6EDF7',
  textSecondary: '#8FA3BF',
};

export default function App() {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <NavigationContainer>
          <StatusBar style="light" backgroundColor={COLORS.bg} />
          <Tab.Navigator
            screenOptions={({ route }) => ({
              tabBarIcon: ({ focused, color, size }) => {
                const icons = {
                  Dashboard: focused ? 'grid' : 'grid-outline',
                  Trade: focused ? 'trending-up' : 'trending-up-outline',
                  Portfolio: focused ? 'briefcase' : 'briefcase-outline',
                  'AI Intel': focused ? 'hardware-chip' : 'hardware-chip-outline',
                  Market: focused ? 'globe' : 'globe-outline',
                };
                return <Ionicons name={icons[route.name]} size={size} color={color} />;
              },
              tabBarActiveTintColor: COLORS.green,
              tabBarInactiveTintColor: COLORS.textSecondary,
              tabBarStyle: {
                backgroundColor: COLORS.panel,
                borderTopColor: COLORS.border,
                borderTopWidth: 1,
                paddingBottom: 4,
                height: 60,
              },
              tabBarLabelStyle: {
                fontFamily: 'monospace',
                fontSize: 10,
              },
              headerStyle: {
                backgroundColor: COLORS.panel,
                borderBottomColor: COLORS.border,
                borderBottomWidth: 1,
                elevation: 0,
                shadowOpacity: 0,
              },
              headerTintColor: COLORS.textPrimary,
              headerTitleStyle: {
                fontFamily: 'monospace',
                fontSize: 14,
                fontWeight: '600',
              },
            })}
          >
            <Tab.Screen name="Dashboard" component={DashboardScreen} options={{ title: 'Dashboard' }} />
            <Tab.Screen name="Trade" component={TradeScreen} options={{ title: 'Trade' }} />
            <Tab.Screen name="Portfolio" component={PortfolioScreen} options={{ title: 'Portfolio' }} />
            <Tab.Screen name="AI Intel" component={AIScreen} options={{ title: 'AI Intel' }} />
            <Tab.Screen name="Market" component={MarketScreen} options={{ title: 'Market' }} />
          </Tab.Navigator>
        </NavigationContainer>
      </SafeAreaProvider>
    </Provider>
  );
}
