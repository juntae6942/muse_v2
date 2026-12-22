import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackIcon } from '@/components/icons/BackIcon';
import { CreateTicketIcon } from '@/components/icons/CreateTicketIcon';
import { WHITE } from '@/constants/colors';

// 웹 detail/DetailHeader.jsx: 뒤로 가기, 티켓북 작성
export function DetailHeader({ performanceId }: { performanceId: string }) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="뒤로 가기"
        hitSlop={8}
        style={styles.button}
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}>
        <BackIcon />
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="티켓북 작성"
        hitSlop={8}
        style={[styles.button, styles.right]}
        onPress={() =>
          router.push({
            pathname: '/ticket-book/create/[performanceId]',
            params: { performanceId },
          })
        }>
        <CreateTicketIcon />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    backgroundColor: WHITE,
  },
  button: { height: 47, minWidth: 32, justifyContent: 'center' },
  right: { alignItems: 'flex-end' },
});
