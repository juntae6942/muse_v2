import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { SearchBarIcon } from '@/components/icons/SearchBarIcon';
import { BLACK, GRAY1, GRAY4 } from '@/constants/colors';
import { FONT_FAMILY } from '@/constants/typography';

// 웹 search/SearchBar.jsx
export function SearchBar(props: TextInputProps) {
  return (
    <View style={styles.container}>
      <SearchBarIcon />
      <TextInput
        placeholderTextColor={GRAY4}
        returnKeyType="search"
        clearButtonMode="while-editing"
        autoCorrect={false}
        autoCapitalize="none"
        style={styles.input}
        {...props}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 40,
    paddingHorizontal: 15,
    borderRadius: 8,
    backgroundColor: GRAY1,
  },
  input: { flex: 1, height: '100%', fontFamily: FONT_FAMILY.LIGHT, fontSize: 14, color: BLACK },
});
