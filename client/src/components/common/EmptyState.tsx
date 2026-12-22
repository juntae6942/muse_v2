import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { GRAY4 } from '@/constants/colors';

import { Button } from './Button';
import { Text } from './Text';

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  buttonTitle: string;
  onPress: () => void;
}

export function EmptyState({ icon, title, description, buttonTitle, onPress }: EmptyStateProps) {
  return (
    <View style={styles.container}>
      {icon}
      <Text weight="BOLD" style={styles.title}>
        {title}
      </Text>
      <Text size={12} color={GRAY4}>
        {description}
      </Text>
      <Button title={buttonTitle} size={12} style={styles.button} onPress={onPress} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', marginTop: 100 },
  title: { marginTop: 26, marginBottom: 8 },
  button: { height: 40, marginTop: 16, borderRadius: 30 },
});
