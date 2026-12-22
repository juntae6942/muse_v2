import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import { patchUserNicknameApi } from '@/api/authApi';
import { Button } from '@/components/common/Button';
import { Dialog } from '@/components/common/Dialog';
import { Input } from '@/components/common/Input';
import { Text } from '@/components/common/Text';
import { BLACK, GRAY1, GRAY5 } from '@/constants/colors';
import { setName } from '@/store/slices/userSlice';
import { useAppDispatch } from '@/store/store';

const MAX_LENGTH = 10;

interface NicknameDialogProps {
  username: string;
  onClose: () => void;
}

// 웹 modal/NicknmaeEdiModal.jsx. 열 때마다 새로 그려서 입력값이 현재 닉네임으로 시작한다
export function NicknameDialog({ username, onClose }: NicknameDialogProps) {
  const dispatch = useAppDispatch();
  const [text, setText] = useState(username);
  const [saving, setSaving] = useState(false);
  const nickname = text.trim();

  const save = async () => {
    setSaving(true);
    try {
      await patchUserNicknameApi(nickname);
      dispatch(setName(nickname));
      onClose();
    } catch {
      setSaving(false);
      Alert.alert('닉네임을 바꾸지 못했어요', '잠시 후 다시 시도해 주세요.');
    }
  };

  return (
    <Dialog visible onClose={onClose}>
      <Text weight="BOLD">닉네임 수정</Text>
      <Input
        autoFocus
        accessibilityLabel="닉네임"
        placeholder={`${MAX_LENGTH}자 이내`}
        maxLength={MAX_LENGTH}
        style={styles.input}
        value={text}
        onChangeText={setText}
      />
      <View style={styles.buttons}>
        <Button
          title="취소"
          size={14}
          color={BLACK}
          backgroundColor={GRAY1}
          style={styles.button}
          onPress={onClose}
        />
        <Button
          title="확인"
          size={14}
          disabled={saving || !nickname || nickname === username}
          style={styles.button}
          onPress={save}
        />
      </View>
    </Dialog>
  );
}

const styles = StyleSheet.create({
  input: { marginTop: 16, borderRadius: 8, borderColor: GRAY5, paddingHorizontal: 12 },
  buttons: { flexDirection: 'row', gap: 8, marginTop: 20 },
  button: { flex: 1, height: 42 },
});
