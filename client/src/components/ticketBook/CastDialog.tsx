import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet } from 'react-native';

import { Button } from '@/components/common/Button';
import { Dialog } from '@/components/common/Dialog';
import { Text } from '@/components/common/Text';
import { SearchBar } from '@/components/search/SearchBar';
import { BLUE, GRAY4, GRAY5, LIGHT_BLUE, WHITE } from '@/constants/colors';

const MAX_LENGTH = 255; // 백엔드 cast_members 컬럼 길이

interface CastDialogProps {
  visible: boolean;
  candidates: string[]; // 공연에 등록된 출연진
  selected: string[];
  onChange: (selected: string[]) => void;
  onClose: () => void;
}

// 웹 modal/SearchCastMemberModal.jsx + AddCastMemberModal.jsx.
// 배우 검색 API 가 없어 공연 출연진에서 고르거나, 목록에 없는 이름은 직접 추가한다
export function CastDialog({ visible, candidates, selected, onChange, onClose }: CastDialogProps) {
  const [text, setText] = useState('');
  // 쉼표는 이름을 구분하는 글자라 이름에 넣을 수 없다
  const keyword = text.replaceAll(',', ' ').trim();
  const names = [...new Set([...candidates, ...selected])];
  const matches = names.filter((name) => name.includes(keyword));

  const toggle = (name: string) => {
    if (selected.includes(name)) {
      onChange(selected.filter((value) => value !== name));
      return;
    }
    const next = [...selected, name];
    if (next.join(', ').length > MAX_LENGTH) {
      Alert.alert('출연자를 더 추가할 수 없어요', '선택한 출연자를 줄여 주세요.');
      return;
    }
    onChange(next);
  };

  return (
    <Dialog visible={visible} onClose={onClose}>
      <Text weight="BOLD" style={styles.title}>
        출연자 선택
      </Text>
      <SearchBar value={text} onChangeText={setText} placeholder="배우 이름을 입력하세요" />
      <ScrollView
        style={styles.list}
        contentContainerStyle={styles.tags}
        keyboardShouldPersistTaps="handled">
        {names.length === 0 && !keyword && (
          <Text size={12} color={GRAY4}>
            등록된 출연진이 없어요. 이름을 입력해 추가해 주세요.
          </Text>
        )}
        {matches.map((name) => {
          const active = selected.includes(name);
          return (
            <Pressable
              key={name}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              style={[styles.tag, active && styles.active]}
              onPress={() => toggle(name)}>
              <Text size={13} color={active ? BLUE : GRAY5}>
                {name}
              </Text>
            </Pressable>
          );
        })}
        {!!keyword && !names.includes(keyword) && (
          <Pressable
            accessibilityRole="button"
            style={[styles.tag, styles.add]}
            onPress={() => {
              toggle(keyword);
              setText('');
            }}>
            <Text size={13} color={GRAY5}>
              + ‘{keyword}’ 직접 추가
            </Text>
          </Pressable>
        )}
      </ScrollView>
      <Button title="확인" size={14} onPress={onClose} />
    </Dialog>
  );
}

const styles = StyleSheet.create({
  title: { textAlign: 'center', marginBottom: 16 },
  list: { height: 200, marginVertical: 16 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: {
    borderWidth: 0.5,
    borderColor: GRAY5,
    borderRadius: 32,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: WHITE,
  },
  active: { backgroundColor: LIGHT_BLUE, borderColor: LIGHT_BLUE },
  add: { borderStyle: 'dashed' },
});
