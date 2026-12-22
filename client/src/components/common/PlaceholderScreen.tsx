import { StyleSheet, View } from 'react-native';

import { GRAY4, WHITE } from '@/constants/colors';

import { Text } from './Text';

// 화면 뼈대용. 각 화면을 실제로 옮기면서 교체
export function PlaceholderScreen({ title, source }: { title: string; source: string }) {
  return (
    <View style={styles.container}>
      <Text size={18} weight="BOLD">
        {title}
      </Text>
      <Text size={12} color={GRAY4}>
        웹 원본: {source}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: WHITE,
  },
});
