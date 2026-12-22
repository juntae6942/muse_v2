import { Image } from 'expo-image';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getPosterSource } from '@/api/performanceApi';
import { Button } from '@/components/common/Button';
import { Text } from '@/components/common/Text';
import { DetailHeader } from '@/components/detail/DetailHeader';
import { DetailTab, type DetailTabType } from '@/components/detail/DetailTab';
import { PerformanceInfo } from '@/components/detail/PerformanceInfo';
import { ReviewList } from '@/components/detail/ReviewList';
import { LikeIcon } from '@/components/icons/LikeIcon';
import { GRAY1, GRAY5, NAVY } from '@/constants/colors';
import { usePerformanceDetail } from '@/hooks/usePerformanceDetail';

// 웹 pages/Detail.jsx
export default function PerformanceDetailScreen() {
  const { performanceId } = useLocalSearchParams<{ performanceId: string }>();
  const { status, performance, liked, reviews, retry, toggleLike } =
    usePerformanceDetail(performanceId);
  const [tab, setTab] = useState<DetailTabType>('info');
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.screen}>
      <DetailHeader performanceId={performanceId} />
      {status === 'loading' && (
        <View style={styles.message}>
          <ActivityIndicator color={NAVY} />
        </View>
      )}
      {status === 'error' && (
        <View style={styles.message}>
          <Text color={GRAY5}>공연 정보를 불러오지 못했어요</Text>
          <Button title="다시 시도" size={14} onPress={retry} />
        </View>
      )}
      {performance && (
        <ScrollView
          stickyHeaderIndices={[1]}
          contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}>
          <View style={styles.top}>
            <Image source={getPosterSource(performance.id)} style={styles.poster} transition={150} />
            <View style={styles.titleRow}>
              <Text size={17} weight="SEMIBOLD" style={styles.title}>
                {performance.performanceName}
              </Text>
              {liked !== null && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="찜하기"
                  accessibilityState={{ selected: liked }}
                  hitSlop={12}
                  onPress={toggleLike}>
                  <LikeIcon liked={liked} />
                </Pressable>
              )}
            </View>
          </View>
          <DetailTab selected={tab} onSelect={setTab} />
          <View>
            {tab === 'info' ? (
              <PerformanceInfo performance={performance} />
            ) : (
              <ReviewList reviews={reviews} />
            )}
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  message: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
  top: { alignItems: 'center', paddingTop: 10 },
  poster: { width: 165, height: 224, backgroundColor: GRAY1 },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    alignSelf: 'stretch',
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  title: { flex: 1, lineHeight: 24 },
});
