import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';

import { getPosterSource, type Performance } from '@/api/performanceApi';
import { Text } from '@/components/common/Text';
import { CheckedIcon } from '@/components/icons/CheckedIcon';
import { DIM2, GRAY1 } from '@/constants/colors';

interface PerformancePickerProps {
  performances: Performance[];
  picked: number[];
  onToggle: (id: number) => void;
}

// 웹 onboarding/Onbaording3.jsx
export function PerformancePicker({ performances, picked, onToggle }: PerformancePickerProps) {
  return (
    <View style={styles.grid}>
      {performances.map(({ id, performanceName }) => {
        // 작품을 고르는 화면이라 "[서울]" 같은 지역 표기는 뺀다
        const name = performanceName.replace(/\s*\[.*?\]/g, '');
        const checked = picked.includes(id);
        return (
          <Pressable
            key={id}
            accessibilityRole="checkbox"
            accessibilityLabel={name}
            accessibilityState={{ checked }}
            style={styles.item}
            onPress={() => onToggle(id)}>
            <Image source={getPosterSource(id)} style={styles.poster} transition={150} />
            {checked && (
              <View style={[styles.poster, styles.checked]}>
                <CheckedIcon />
              </View>
            )}
            <Text size={12} weight="MEDIUM" numberOfLines={1} style={styles.name}>
              {name}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  // 한 줄에 3개. 간격은 항목 안쪽 여백으로 만든다
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -7, rowGap: 16 },
  item: { width: '33.33%', paddingHorizontal: 7 },
  poster: { width: '100%', height: 140, borderRadius: 10, backgroundColor: GRAY1 },
  checked: {
    position: 'absolute',
    top: 0,
    left: 7,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: DIM2,
  },
  name: { marginTop: 6, textAlign: 'center' },
});
