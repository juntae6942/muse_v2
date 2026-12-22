import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/common/Button';
import { Dialog } from '@/components/common/Dialog';
import { Text } from '@/components/common/Text';
import { BLUE, GRAY2, GRAY5, LIGHT_BLUE, WHITE } from '@/constants/colors';
import { SELECTABLE_GENRES } from '@/constants/content';

const MAX = 3;

interface GenreDialogProps {
  visible: boolean;
  genres: string[];
  onSave: (genres: string[]) => void;
  onClose: () => void;
}

// 웹 modal/GenreSelectModal.jsx
export function GenreDialog({ visible, genres, onSave, onClose }: GenreDialogProps) {
  const [selected, setSelected] = useState(genres);

  const toggle = (genre: string) =>
    setSelected((prev) =>
      prev.includes(genre) ? prev.filter((value) => value !== genre) : [...prev, genre],
    );

  return (
    <Dialog
      visible={visible}
      onClose={() => {
        setSelected(genres);
        onClose();
      }}>
      <Text size={12} color={GRAY5}>
        최대 {MAX}개까지 선택하실 수 있어요.
      </Text>
      <View style={styles.tags}>
        {SELECTABLE_GENRES.map(([key, label]) => {
          const active = selected.includes(key);
          const disabled = !active && selected.length >= MAX;
          const backgroundColor = active ? LIGHT_BLUE : disabled ? GRAY2 : WHITE;
          return (
            <Pressable
              key={key}
              accessibilityRole="button"
              accessibilityState={{ selected: active, disabled }}
              disabled={disabled}
              style={[
                styles.tag,
                { backgroundColor, borderColor: active || disabled ? backgroundColor : GRAY5 },
              ]}
              onPress={() => toggle(key)}>
              <Text size={12} color={active ? BLUE : GRAY5}>
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Button
        title="저장하기"
        size={14}
        disabled={selected.length === 0}
        onPress={() => onSave(selected)}
      />
    </Dialog>
  );
}

const styles = StyleSheet.create({
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginVertical: 16 },
  tag: { borderWidth: 0.5, borderRadius: 32, paddingHorizontal: 10, paddingVertical: 8 },
});
