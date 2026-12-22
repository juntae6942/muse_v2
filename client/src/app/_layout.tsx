import { Lobster_400Regular } from '@expo-google-fonts/lobster';
import { Unbounded_500Medium } from '@expo-google-fonts/unbounded';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';

import { WHITE } from '@/constants/colors';
import store, { persistor, useAppSelector } from '@/store/store';

SplashScreen.preventAutoHideAsync();

function RootNavigator() {
  const isLoggedIn = useAppSelector((state) => Boolean(state.user.value.token));

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: WHITE } }}>
      {/* 웹 PrivateRoute 에 해당: 로그인해야 접근 가능 */}
      <Stack.Protected guard={isLoggedIn}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="performance/[performanceId]" />
        <Stack.Screen name="favorite" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="preference" />
        <Stack.Screen name="ticket-book/[ticketBookId]" />
        <Stack.Screen name="ticket-book/create/[performanceId]" />
        <Stack.Screen name="ticket-book/cast-search/[performanceId]" />
      </Stack.Protected>

      {/* 웹 PublicRoute 에 해당: 로그인 전에만 접근 */}
      <Stack.Protected guard={!isLoggedIn}>
        <Stack.Screen name="login" />
      </Stack.Protected>

      {/* 로그인 여부와 관계없이 접근 가능 */}
      <Stack.Screen name="oauth/redirected/kakao" />
      <Stack.Screen name="shared/[id]" />
      <Stack.Screen name="shared/book/[ticketBookId]" />
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    'Pretendard-Regular': require('../../assets/fonts/Pretendard-Regular.otf'),
    'Pretendard-Medium': require('../../assets/fonts/Pretendard-Medium.otf'),
    'Pretendard-SemiBold': require('../../assets/fonts/Pretendard-SemiBold.otf'),
    'Pretendard-Bold': require('../../assets/fonts/Pretendard-Bold.otf'),
    Lobster_400Regular,
    Unbounded_500Medium,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <Provider store={store}>
      <PersistGate persistor={persistor}>
        <StatusBar style="dark" />
        <RootNavigator />
      </PersistGate>
    </Provider>
  );
}
