import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { getMyLikePerformanceApi } from '@/api/performanceApi';
import { BackHeader } from '@/components/common/BackHeader';
import { EmptyState } from '@/components/common/EmptyState';
import { LoadState } from '@/components/common/LoadState';
import { FavoriteIcon } from '@/components/icons/FavoriteIcon';
import { SearchResult } from '@/components/search/SearchResult';
import { useFocusFetch } from '@/hooks/useFocusFetch';

// 웹 pages/Favorite.jsx
export default function FavoriteScreen() {
  const { data, failed, retry } = useFocusFetch(getMyLikePerformanceApi);

  return (
    <View style={styles.screen}>
      <BackHeader title="저장한 공연" />
      {data ? (
        <SearchResult
          performances={[...data].reverse()} // 최근에 저장한 공연부터
          onSelect={(performanceId) =>
            router.push({ pathname: '/performance/[performanceId]', params: { performanceId } })
          }
          empty={
            <EmptyState
              icon={<FavoriteIcon />}
              title="저장한 공연이 없어요"
              description="내 취향인 공연을 찾아 저장해보세요"
              buttonTitle="공연 둘러보러 가기"
              onPress={() => router.dismissTo('/search')}
            />
          }
        />
      ) : (
        <LoadState
          error={failed ? '저장한 공연을 불러오지 못했어요' : undefined}
          onRetry={retry}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
});
