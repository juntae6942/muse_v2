import { Image } from 'expo-image';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { getPosterSource, type Performance } from '@/api/performanceApi';
import { Text } from '@/components/common/Text';
import { GRAY1, GRAY4 } from '@/constants/colors';

const SIDE_PADDING = 18;
const GAP = 16;
const COLUMNS = 3;
const ROWS = 2;

interface PopularPerformancesProps {
  performances: Performance[];
  onSelect: (id: number) => void;
}

// 웹 search/Popular.jsx
export function PopularPerformances({ performances, onSelect }: PopularPerformancesProps) {
  const { width } = useWindowDimensions();
  const itemWidth = Math.floor((width - SIDE_PADDING * 2 - GAP * (COLUMNS - 1)) / COLUMNS);

  if (performances.length === 0) return null;

  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      contentContainerStyle={styles.content}>
      {/* 웹에는 '실시간'으로 표시되지만 실제 기준은 최근 31일 예매 순위 */}
      <Text size={12} weight="SEMIBOLD" color={GRAY4}>
        요즘 인기 작품
      </Text>
      <View style={styles.grid}>
        {performances.slice(0, COLUMNS * ROWS).map(({ id, performanceName }) => (
          <Pressable
            key={id}
            accessibilityRole="button"
            accessibilityLabel={performanceName}
            style={{ width: itemWidth }}
            onPress={() => onSelect(id)}>
            <Image source={getPosterSource(id)} style={styles.poster} transition={150} />
            <Text size={12} weight="MEDIUM" numberOfLines={2} style={styles.name}>
              {performanceName}
            </Text>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: SIDE_PADDING, paddingVertical: 26, gap: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', columnGap: GAP, rowGap: 20 },
  poster: { width: '100%', height: 140, borderRadius: 5, backgroundColor: GRAY1 },
  name: { marginTop: 6 },
});
