import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { GRAY5, NAVY } from '@/constants/colors';

import { Button } from './Button';
import { Text } from './Text';

interface LoadStateProps {
  error?: string; // 없으면 불러오는 중
  onRetry: () => void;
}

export function LoadState({ error, onRetry }: LoadStateProps) {
  return (
    <View style={styles.container}>
      {error ? (
        <>
          <Text color={GRAY5}>{error}</Text>
          <Button title="다시 시도" size={14} onPress={onRetry} />
        </>
      ) : (
        <ActivityIndicator color={NAVY} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
});
