import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackIcon } from '@/components/icons/BackIcon';
import { WHITE } from '@/constants/colors';

import { Text } from './Text';

interface BackHeaderProps {
  title?: string;
  backgroundColor?: string;
  children?: ReactNode; // 오른쪽 버튼들
}

export function BackHeader({ title, backgroundColor = WHITE, children }: BackHeaderProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="뒤로 가기"
        hitSlop={8}
        style={styles.side}
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}>
        <BackIcon />
      </Pressable>
      {title && <Text weight="MEDIUM">{title}</Text>}
      <View style={[styles.side, styles.right]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
  },
  side: { height: 47, minWidth: 64, justifyContent: 'center' },
  right: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 16 },
});
