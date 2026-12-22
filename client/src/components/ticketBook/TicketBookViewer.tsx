import { Image } from 'expo-image';
import { useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import type { TicketBook } from '@/api/ticketBookApi';
import { Text } from '@/components/common/Text';
import { GRAY1, GRAY5 } from '@/constants/colors';

import { Receipt } from './Receipt';
import { Ticket } from './Ticket';
import type { TicketBookItem } from './TicketBookCover';

function Photos({ photos }: Pick<TicketBook, 'photos'>) {
  const { width } = useWindowDimensions();
  const [index, setIndex] = useState(0);

  return (
    <View style={styles.photos}>
      <Text size={12} color={GRAY5}>
        {index + 1}/{photos.length}
      </Text>
      <FlatList
        data={photos}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={({ url }) => url}
        style={{ width, flexGrow: 0 }}
        onMomentumScrollEnd={({ nativeEvent }) =>
          setIndex(Math.round(nativeEvent.contentOffset.x / width))
        }
        renderItem={({ item }) => (
          <Image source={item.url} contentFit="contain" style={{ width, height: width * 1.2 }} />
        )}
      />
    </View>
  );
}

interface TicketBookViewerProps {
  ticketBook: TicketBook;
  item: TicketBookItem | null;
  onClose: () => void;
}

// 웹 modal/ImageModal.jsx, ReceiptModal.jsx, TicketModal.jsx
export function TicketBookViewer({ ticketBook, item, onClose }: TicketBookViewerProps) {
  return (
    <Modal visible={item !== null} animationType="fade" onRequestClose={onClose}>
      <View style={styles.container}>
        {item === 'photos' && <Photos photos={ticketBook.photos} />}
        {item === 'receipt' && (
          <View style={styles.receipt}>
            <Receipt ticketBook={ticketBook} width={390} />
          </View>
        )}
        {item === 'ticket' && <Ticket performanceId={ticketBook.performanceId} width={210} />}
        <Pressable accessibilityRole="button" hitSlop={20} onPress={onClose}>
          <Text>닫기</Text>
        </Pressable>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
    backgroundColor: GRAY1,
  },
  photos: { alignItems: 'center', gap: 16 },
  // 영수증 이미지는 오른쪽 그림자 여백이 넓어서 종이가 가운데 오도록 민다
  receipt: { marginLeft: 48 },
});
