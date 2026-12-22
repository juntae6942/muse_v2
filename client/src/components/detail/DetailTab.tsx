import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/common/Text';
import { BLACK, GRAY3, GRAY4, NAVY, WHITE } from '@/constants/colors';

export type DetailTabType = 'info' | 'review';

const TABS: { type: DetailTabType; label: string }[] = [
  { type: 'info', label: '작품 정보' },
  { type: 'review', label: '후기' },
];

interface DetailTabProps {
  selected: DetailTabType;
  onSelect: (type: DetailTabType) => void;
}

// 웹 detail/DetailTab.jsx
export function DetailTab({ selected, onSelect }: DetailTabProps) {
  return (
    <View style={styles.container} accessibilityRole="tablist">
      {TABS.map(({ type, label }) => {
        const active = type === selected;
        return (
          <Pressable
            key={type}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            style={styles.tab}
            onPress={() => onSelect(type)}>
            <View style={[styles.label, active && styles.active]}>
              <Text size={13} weight="SEMIBOLD" color={active ? BLACK : GRAY4}>
                {label}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: GRAY3,
    backgroundColor: WHITE,
  },
  tab: { flex: 1, alignItems: 'center' },
  label: { height: 42, justifyContent: 'center', paddingHorizontal: 4 },
  active: { borderBottomWidth: 2, borderBottomColor: NAVY },
});
