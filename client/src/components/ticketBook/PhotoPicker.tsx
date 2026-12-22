import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/common/Text';
import { DeleteImageIcon } from '@/components/icons/DeleteImageIcon';
import { PlusIcon } from '@/components/icons/PlusIcon';
import { GRAY1, GRAY2, GRAY4, GRAY5 } from '@/constants/colors';
import { MAX_PHOTOS, type FormPhoto } from '@/hooks/useTicketBookForm';

interface PhotoPickerProps {
  photos: FormPhoto[];
  onAdd: () => void;
  onRemove: (uri: string) => void;
}

export function PhotoPicker({ photos, onAdd, onRemove }: PhotoPickerProps) {
  return (
    <View style={styles.container}>
      {photos.length > 0 && (
        <View style={styles.row}>
          {photos.map(({ uri }, index) => (
            <View key={uri} style={styles.photo}>
              <Image source={uri} style={styles.image} />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`사진 ${index + 1} 삭제`}
                hitSlop={8}
                style={styles.remove}
                onPress={() => onRemove(uri)}>
                <DeleteImageIcon />
              </Pressable>
            </View>
          ))}
        </View>
      )}
      {photos.length < MAX_PHOTOS && (
        <Pressable accessibilityRole="button" style={styles.add} onPress={onAdd}>
          <Text weight="SEMIBOLD" color={GRAY5}>
            함께 기록할 사진을 추가해주세요
          </Text>
          <PlusIcon />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 16 },
  row: { flexDirection: 'row', gap: 8 },
  photo: { width: '31.5%', aspectRatio: 1 },
  image: { flex: 1, borderRadius: 10, backgroundColor: GRAY1 },
  remove: { position: 'absolute', top: 6, right: 6 },
  add: {
    height: 110,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    borderWidth: 1,
    borderColor: GRAY4,
    borderRadius: 10,
    backgroundColor: GRAY2,
  },
});
