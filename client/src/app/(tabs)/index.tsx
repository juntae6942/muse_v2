import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import { Button } from '@/components/common/Button';
import { Text } from '@/components/common/Text';
import { Banner } from '@/components/home/Banner';
import { PerformanceCarousel } from '@/components/home/PerformanceCarousel';
import { GRAY5, NAVY } from '@/constants/colors';
import { CURATION_FEED } from '@/constants/content';
import { useHomePerformances } from '@/hooks/useHomePerformances';
import { useAppSelector } from '@/store/store';

// 웹 pages/Main.jsx. 웹의 세 번째 목록(curation3)은 백엔드에 /performances/custom 이 없어 예매 순위로 대신함
export default function HomeScreen() {
  const username = useAppSelector((state) => state.user.value.username);
  const { status, recommended, popular, random, upcoming, refreshing, refresh } = useHomePerformances();
  const isEmpty = [recommended, popular, random, upcoming].every((list) => list.length === 0);

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}>
      <Banner />
      {status === 'loading' ? (
        <View style={styles.message}>
          <ActivityIndicator color={NAVY} />
        </View>
      ) : status === 'error' ? (
        <View style={styles.message}>
          <Text color={GRAY5}>공연을 불러오지 못했어요</Text>
          <Button title="다시 시도" size={14} disabled={refreshing} onPress={refresh} />
        </View>
      ) : isEmpty ? (
        <View style={styles.message}>
          <Text color={GRAY5}>아직 보여드릴 공연이 없어요</Text>
        </View>
      ) : (
        <View style={styles.feed}>
          {recommended.length > 0 && (
            <PerformanceCarousel
              title={`${username || '회원'}${CURATION_FEED.curation1.title}`}
              kind="recommend"
              performances={recommended}
            />
          )}
          {popular.length > 0 && (
            <PerformanceCarousel
              title={CURATION_FEED.popular.title}
              kind="popular"
              performances={popular}
            />
          )}
          {random.length > 0 && (
            <PerformanceCarousel
              title={CURATION_FEED.curation2.title}
              kind="current"
              performances={random}
            />
          )}
          {upcoming.length > 0 && (
            <PerformanceCarousel
              title={CURATION_FEED.upcoming.title}
              kind="upcoming"
              performances={upcoming}
              showOpening
            />
          )}
          {/* KOPIS 이용 조건: 출처를 표시하지 않으면 API 제공이 중단될 수 있음 */}
          <Text size={10} color={GRAY5} style={styles.source}>
            출처: (재)예술경영지원센터 공연예술통합전산망, www.kopis.or.kr
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1 },
  feed: { paddingVertical: 25, gap: 40 },
  source: { paddingHorizontal: 18 },
  message: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 40 },
});
