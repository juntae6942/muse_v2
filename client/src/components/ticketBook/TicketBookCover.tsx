import { Image, ImageBackground } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';

import type { TicketBook } from '@/api/ticketBookApi';
import { usePosterColor } from '@/hooks/usePosterColor';

import { Receipt } from './Receipt';
import { Ticket } from './Ticket';

export type TicketBookItem = 'photos' | 'receipt' | 'ticket';

const EMPTY_PHOTO = require('../../../assets/images/ticketbook/empty.png');

function Polaroid({ url }: { url?: string }) {
  return (
    <ImageBackground
      source={require('../../../assets/images/ticketbook/polaroid.png')}
      style={styles.polaroid}>
      <Image source={url ?? EMPTY_PHOTO} style={styles.photo} />
    </ImageBackground>
  );
}

interface TicketBookCoverProps {
  ticketBook: TicketBook;
  onOpen: (item: TicketBookItem) => void;
}

// 웹 bookDetail/TicketBook.jsx: 티켓북 위에 사진, 영수증, 티켓을 올려 둔 모습. 누르면 크게 보인다
export function TicketBookCover({ ticketBook, onOpen }: TicketBookCoverProps) {
  const { photos, performanceId } = ticketBook;
  const { color } = usePosterColor(performanceId);

  return (
    <ImageBackground
      source={require('../../../assets/images/ticketbook/TicketBookCover.png')}
      style={styles.cover}>
      <View style={[styles.spine, { backgroundColor: color }]} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={photos.length ? `사진 ${photos.length}장` : '사진 없음'}
        disabled={photos.length === 0}
        style={styles.photos}
        onPress={() => onOpen('photos')}>
        <Polaroid url={photos[0]?.url} />
        <View style={styles.secondPolaroid}>
          <Polaroid url={photos[1]?.url} />
        </View>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="후기 영수증 크게 보기"
        style={styles.receipt}
        onPress={() => onOpen('receipt')}>
        <Receipt ticketBook={ticketBook} width={125} />
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="티켓 크게 보기"
        style={styles.ticket}
        onPress={() => onOpen('ticket')}>
        <View style={styles.rotated}>
          <Ticket performanceId={performanceId} width={84} />
        </View>
        <Image
          source={require('../../../assets/images/ticketbook/TicketSlot.png')}
          style={StyleSheet.absoluteFill}
        />
      </Pressable>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  cover: { width: 312, height: 420 },
  // 표지 이미지에 그려진 남색 책등 자리
  spine: {
    position: 'absolute',
    left: 3,
    top: 2,
    width: 21,
    height: 395,
    borderTopLeftRadius: 3,
    borderBottomLeftRadius: 3,
  },
  photos: { position: 'absolute', left: 42, top: 65, width: 118, height: 148 },
  polaroid: { width: 100, height: 122, alignItems: 'center' },
  photo: { width: 80, height: 92, marginTop: 9 },
  secondPolaroid: { position: 'absolute', right: 0, bottom: 0 },
  receipt: { position: 'absolute', right: 17, top: 65 },
  ticket: { position: 'absolute', left: 57, bottom: 46, width: 205, height: 94 },
  rotated: { position: 'absolute', left: 61, top: -50, transform: [{ rotate: '-90deg' }] },
});
