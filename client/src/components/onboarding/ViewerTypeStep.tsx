import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/common/Text';
import { CheckedIcon } from '@/components/icons/CheckedIcon';
import { DIM2, GRAY0, GRAY4 } from '@/constants/colors';

const VIEWER_TYPES = [
  {
    image: require('../../../assets/images/rank3rd_newbie.png'),
    text: '이제 막 뮤지컬에 입문했어요!\n어떤 작품을 볼지 고민돼요',
  },
  {
    image: require('../../../assets/images/rank2nd_lover.png'),
    text: '좋아하는 뮤지컬이 있어요!\n종종 뮤지컬을 관람하며 힐링해요',
  },
  {
    image: require('../../../assets/images/rank1st_mania.png'),
    text: '뮤지컬 빼면 시체!\nn차 관람도 즐기는 뮤덕이에요',
  },
];

interface ViewerTypeStepProps {
  selected: number | null;
  onSelect: (index: number) => void;
}

// 웹 onboarding/Onboarding2.jsx
export function ViewerTypeStep({ selected, onSelect }: ViewerTypeStepProps) {
  return (
    <View style={styles.list}>
      {VIEWER_TYPES.map(({ image, text }, index) => (
        <Pressable
          key={text}
          accessibilityRole="radio"
          accessibilityLabel={text.replace('\n', ' ')}
          accessibilityState={{ checked: selected === index }}
          style={styles.item}
          onPress={() => onSelect(index)}>
          <Image source={image} style={styles.image} contentFit="contain" />
          <Text size={12} weight="MEDIUM" style={styles.text}>
            {text}
          </Text>
          {selected === index && (
            <View style={styles.selected}>
              <CheckedIcon />
            </View>
          )}
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 24 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 110,
    paddingHorizontal: 31,
    borderWidth: 1,
    borderColor: GRAY4,
    borderRadius: 10,
    backgroundColor: GRAY0,
    overflow: 'hidden',
  },
  image: { width: 62, height: 80 },
  text: { flex: 1, textAlign: 'center', lineHeight: 18 },
  selected: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: DIM2,
  },
});
