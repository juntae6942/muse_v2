import { Pressable, ScrollView, StyleSheet } from 'react-native';

import { Text } from '@/components/common/Text';
import { GRAY1 } from '@/constants/colors';

interface SuggestionsProps {
  terms: string[];
  onSelect: (term: string) => void;
}

export function Suggestions({ terms, onSelect }: SuggestionsProps) {
  if (terms.length === 0) return null;

  return (
    <ScrollView
      horizontal
      keyboardShouldPersistTaps="handled"
      showsHorizontalScrollIndicator={false}
      style={styles.row}
      contentContainerStyle={styles.content}>
      {terms.map((term) => (
        <Pressable
          key={term}
          accessibilityRole="button"
          accessibilityLabel={`연관 검색어 ${term}`}
          style={styles.chip}
          onPress={() => onSelect(term)}>
          <Text size={13}>{term}</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // 결과 목록이 길어도 눌려서 글자가 잘리지 않게 한다
  row: { flexGrow: 0, flexShrink: 0 },
  content: { paddingHorizontal: 18, paddingTop: 10, gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 16, backgroundColor: GRAY1 },
});
