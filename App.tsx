import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import HomeScreen from './src/screens/HomeScreen';
import PortionsCalculatorScreen from './src/screens/PortionsCalculatorScreen';
import KitchenTimerScreen from './src/screens/KitchenTimerScreen';
import PizzaDoughCalculatorScreen from './src/screens/PizzaDoughCalculatorScreen';
import PiadinaCalculatorScreen from './src/screens/PiadinaCalculatorScreen';

export type RootStackParamList = {
  Home: undefined;
  PortionsCalculator: undefined;
  KitchenTimer: undefined;
  PizzaDoughCalculator: undefined;
  PiadinaCalculator: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Home"
          screenOptions={{
            headerStyle: {
              backgroundColor: '#FF6B6B',
            },
            headerTintColor: 'white',
            headerTitleStyle: {
              fontWeight: 'bold',
            },
          }}
        >
          <Stack.Screen 
            name="Home" 
            component={HomeScreen} 
            options={{
              title: '🍳 Utility Cucina',
              headerShown: false,
            }}
          />
          <Stack.Screen 
            name="PortionsCalculator" 
            component={PortionsCalculatorScreen} 
            options={{
              title: '🍝 Calcola Porzioni',
            }}
          />
          <Stack.Screen 
            name="KitchenTimer" 
            component={KitchenTimerScreen} 
            options={{
              title: '⏰ Timer Cucina',
            }}
          />
          <Stack.Screen 
            name="PizzaDoughCalculator" 
            component={PizzaDoughCalculatorScreen} 
            options={{
              title: '🍕 Impasto Pizza',
            }}
          />
          <Stack.Screen 
            name="PiadinaCalculator" 
            component={PiadinaCalculatorScreen} 
            options={{
              title: '🫓 Piadine',
            }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}