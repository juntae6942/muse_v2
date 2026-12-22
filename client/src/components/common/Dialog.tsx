import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, StyleSheet, View } from 'react-native';

import { DIM, WHITE } from '@/constants/colors';

interface DialogProps {
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
}

// 화면 가운데 뜨는 창. 바깥을 누르면 닫힌다
export function Dialog({ visible, onClose, children }: DialogProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior="padding" style={styles.container}>
        <Pressable accessibilityLabel="닫기" style={styles.dim} onPress={onClose} />
        <View style={styles.content}>{children}</View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  dim: { ...StyleSheet.absoluteFill, backgroundColor: DIM },
  content: { width: 318, padding: 18, borderRadius: 12, backgroundColor: WHITE },
});
