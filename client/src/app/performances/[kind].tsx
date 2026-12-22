import { router, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { BackHeader } from '@/components/common/BackHeader';
import { Button } from '@/components/common/Button';
import { LoadState } from '@/components/common/LoadState';
import { Text } from '@/components/common/Text';
import { SearchResult } from '@/components/search/SearchResult';
import { GRAY5, NAVY } from '@/constants/colors';
import { PERFORMANCE_LIST_TITLE, type PerformanceListKind } from '@/constants/content';
import { usePerformancePages } from '@/hooks/usePerformancePages';

// 홈 각 줄의 전체보기
export default function PerformanceListScreen() {
  const params = useLocalSearchParams<{ kind: string }>();
  // 딥링크로 없는 목록을 열면 공연 중인 작품을 보여준다
  const kind = (
    params.kind in PERFORMANCE_LIST_TITLE ? params.kind : 'current'
  ) as PerformanceListKind;
  const { performances, status, loadMore, retry } = usePerformancePages(kind);

  return (
    <View style={styles.screen}>
      <BackHeader title={PERFORMANCE_LIST_TITLE[kind]} />
      {performances.length > 0 || status === 'end' ? (
        <SearchResult
          performances={performances}
          onEndReached={loadMore}
          footer={
            status === 'error' ? (
              <Button title="다시 시도" size={14} onPress={retry} />
            ) : status !== 'end' ? (
              <ActivityIndicator color={NAVY} />
            ) : undefined
          }
          onSelect={(performanceId) =>
            router.push({ pathname: '/performance/[performanceId]', params: { performanceId } })
          }
          empty={
            <Text color={GRAY5} style={styles.empty}>
              아직 보여드릴 공연이 없어요
            </Text>
          }
        />
      ) : (
        <LoadState error={status === 'error' ? '공연을 불러오지 못했어요' : undefined} onRetry={retry} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  empty: { marginTop: 100, textAlign: 'center' },
});
