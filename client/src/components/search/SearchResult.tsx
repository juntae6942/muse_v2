import { Image } from 'expo-image';
import type { ReactElement } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';

import { getPosterSource, type Performance } from '@/api/performanceApi';
import { Text } from '@/components/common/Text';
import { GRAY1, GRAY5 } from '@/constants/colors';
import { formatPeriod } from '@/utils/date';

interface SearchResultProps {
  performances: Performance[];
  onSelect: (id: number) => void;
  empty?: ReactElement;
  footer?: ReactElement;
  onEndReached?: () => void;
}

// 웹 search/SearchResult.jsx. 이름이 같은 지역 공연이 많아 제작사 대신 공연장과 기간을 보여준다
export function SearchResult({
  performances,
  onSelect,
  empty,
  footer,
  onEndReached,
}: SearchResultProps) {
  return (
    <FlatList
      data={performances}
      ListEmptyComponent={empty}
      ListFooterComponent={footer}
      onEndReached={onEndReached}
      keyExtractor={({ id }) => String(id)}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      contentContainerStyle={styles.list}
      renderItem={({ item }) => (
        <Pressable accessibilityRole="button" style={styles.item} onPress={() => onSelect(item.id)}>
          <Image
            source={getPosterSource(item.id)}
            recyclingKey={String(item.id)}
            style={styles.poster}
          />
          <View style={styles.texts}>
            <Text weight="SEMIBOLD" numberOfLines={2}>
              {item.performanceName}
            </Text>
            <Text size={12} color={GRAY5} numberOfLines={1}>
              {item.venue}
            </Text>
            <Text size={12} color={GRAY5}>
              {formatPeriod(item.startDate, item.endDate)}
            </Text>
          </View>
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 18, paddingVertical: 18, gap: 16 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  poster: { width: 54, height: 72, borderRadius: 5, backgroundColor: GRAY1 },
  texts: { flex: 1, gap: 3 },
});
