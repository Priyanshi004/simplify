import React from 'react';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'react-native';
import HomeScreen from './screens/HomeScreen';
import DetailScreen from './screens/DetailScreen';
import LandingScreen from './screens/LandingScreen';

const HEADER_BG = '#0f0f2a';
const BORDER = '#1e1e42';

const AppTheme = {
    ...DarkTheme,
    colors: {
        ...DarkTheme.colors,
        background: '#07071a',
        card: HEADER_BG,
        text: '#f0f0ff',
        border: BORDER,
        primary: '#7c3aed',
    },
};

const Stack = createNativeStackNavigator();

export default function App() {
    return (
        <SafeAreaProvider>
            <NavigationContainer theme={AppTheme}>
                <StatusBar barStyle="light-content" backgroundColor={HEADER_BG} />
                <Stack.Navigator
                    screenOptions={{
                        headerStyle: { backgroundColor: HEADER_BG },
                        headerTintColor: '#f0f0ff',
                        headerTitleStyle: { fontWeight: '700', fontSize: 17 },
                        headerShadowVisible: true,
                        headerBackTitleVisible: false,
                        contentStyle: { backgroundColor: '#0d0d1a' },
                    }}
                >
                    <Stack.Screen
                        name="Landing"
                        component={LandingScreen}
                        options={{ headerShown: false }}
                    />
                    <Stack.Screen
                        name="Home"
                        component={HomeScreen}
                        options={{ headerShown: false }}
                    />
                    <Stack.Screen
                        name="Detail"
                        component={DetailScreen}
                        options={({ route }) => ({ title: route.params?.metal?.label || 'Details' })}
                    />
                </Stack.Navigator>
            </NavigationContainer>
        </SafeAreaProvider>
    );
}