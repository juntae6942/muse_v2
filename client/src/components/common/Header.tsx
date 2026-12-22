import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { WHITE } from '@/constants/colors';

import { Text } from './Text';

// 웹 Header.jsx: 좌측 상단 MUSEE 로고(Lobster), 누르면 홈으로
export function Header() {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <Pressable onPress={() => router.navigate('/')} hitSlop={8}>
        <Text logo size={18}>
          MUSEE
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: WHITE,
    paddingHorizontal: 18,
    paddingBottom: 12,
    justifyContent: 'flex-end',
  },
});
