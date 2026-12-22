import { router } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { Button } from '@/components/common/Button';
import { Text } from '@/components/common/Text';
import { PopularPerformances } from '@/components/search/PopularPerformances';
import { SearchBar } from '@/components/search/SearchBar';
import { SearchResult } from '@/components/search/SearchResult';
import { GRAY5, NAVY } from '@/constants/colors';
import { useSearch } from '@/hooks/useSearch';

const goDetail = (id: number) =>
  router.push({ pathname: '/performance/[performanceId]', params: { performanceId: id } });

// 웹 pages/Search.jsx
export default function SearchScreen() {
  const { text, setText, keyword, popular, status, performances, retry } = useSearch();

  return (
    <View style={styles.screen}>
      <View style={styles.bar}>
        <SearchBar value={text} onChangeText={setText} placeholder="작품명을 입력하세요" />
      </View>
      {!keyword ? (
        <PopularPerformances performances={popular} onSelect={goDetail} />
      ) : status === 'loading' ? (
        <ActivityIndicator color={NAVY} style={styles.message} />
      ) : status === 'error' ? (
        <View style={styles.message}>
          <Text color={GRAY5}>검색하지 못했어요</Text>
          <Button title="다시 시도" size={14} onPress={retry} />
        </View>
      ) : performances.length === 0 ? (
        <View style={styles.message}>
          <Text size={16} color={GRAY5}>
            검색된 공연이 없어요
          </Text>
        </View>
      ) : (
        <SearchResult performances={performances} onSelect={goDetail} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  bar: { paddingHorizontal: 18, paddingTop: 8 },
  message: { marginTop: 140, alignItems: 'center', gap: 16 },
});
