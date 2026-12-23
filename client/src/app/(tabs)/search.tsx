import { router } from 'expo-router';
import { ActivityIndicator, Keyboard, StyleSheet, View } from 'react-native';

import { recordSearchTerm } from '@/api/searchApi';
import { Button } from '@/components/common/Button';
import { Text } from '@/components/common/Text';
import { PopularPerformances } from '@/components/search/PopularPerformances';
import { SearchBar } from '@/components/search/SearchBar';
import { SearchResult } from '@/components/search/SearchResult';
import { Suggestions } from '@/components/search/Suggestions';
import { GRAY5, NAVY } from '@/constants/colors';
import { useSearch } from '@/hooks/useSearch';
import { useSuggestions } from '@/hooks/useSuggestions';

const goDetail = (id: number) =>
  router.push({ pathname: '/performance/[performanceId]', params: { performanceId: id } });

// 웹 pages/Search.jsx
export default function SearchScreen() {
  const { text, setText, keyword, popular, status, performances, retry } = useSearch();

  const suggestions = useSuggestions(keyword);

  // 결과를 고르면 입력하던 글자 대신 작품 이름을 세어, '레베' 같은 조각이 추천되지 않게 한다
  const selectResult = (id: number) => {
    const name = performances.find((performance) => performance.id === id)?.performanceName;
    if (name) recordSearchTerm(name.replace(/\[.*?\]/g, '').trim());
    goDetail(id);
  };

  const selectSuggestion = (term: string) => {
    Keyboard.dismiss();
    recordSearchTerm(term);
    setText(term);
  };

  return (
    <View style={styles.screen}>
      <View style={styles.bar}>
        <SearchBar
          value={text}
          onChangeText={setText}
          onSubmitEditing={() => keyword && recordSearchTerm(keyword)}
          placeholder="작품명을 입력하세요"
        />
      </View>
      <Suggestions terms={suggestions} onSelect={selectSuggestion} />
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
        <SearchResult performances={performances} onSelect={selectResult} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  bar: { paddingHorizontal: 18, paddingTop: 8 },
  message: { marginTop: 140, alignItems: 'center', gap: 16 },
});
