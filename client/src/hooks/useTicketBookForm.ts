import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';

import { getDetailPerformanceApi, type PerformanceDetail } from '@/api/performanceApi';
import { postPhotosApi } from '@/api/photosApi';
import {
  getTicketBookDetailApi,
  postGenreApi,
  postTicketBookApi,
  updateTicketBookApi,
} from '@/api/ticketBookApi';
import { parseViewDate, toLocalDateTime } from '@/utils/date';

export const MAX_PHOTOS = 3;

export interface FormPhoto {
  uri: string;
  upload?: { name: string; type: string }; // 새로 고른 사진만. 없으면 이미 저장된 사진
}

interface Form {
  viewDate: Date;
  cast: string[];
  genres: string[];
  star: number;
  visible: boolean;
  content: string;
  photos: FormPhoto[];
}

const emptyForm = (): Form => ({
  viewDate: new Date(),
  cast: [],
  genres: [],
  star: 0,
  visible: true,
  content: '',
  photos: [],
});

const fetchForm = async (ticketBookId: string): Promise<Form> => {
  const { data } = await getTicketBookDetailApi(ticketBookId);
  const { castMembers, star, visible, content } = data.reviewResponse;
  return {
    viewDate: parseViewDate(data.viewDate),
    cast: castMembers ? castMembers.split(',').map((name) => name.trim()) : [],
    genres: [],
    star: star ?? 0,
    visible: visible ?? true,
    content: content ?? '',
    photos: data.photos.map(({ url }) => ({ uri: url })),
  };
};

const uploadPhotos = async (photos: FormPhoto[]) => {
  const files = photos.filter((photo) => photo.upload);
  if (files.length === 0) return photos.map(({ uri }) => uri);

  const formData = new FormData();
  files.forEach(({ uri, upload }) =>
    // RN 의 FormData 는 파일을 { uri, name, type } 으로 받는다
    formData.append('photos', { uri, ...upload } as unknown as Blob),
  );
  const { data } = await postPhotosApi(formData);
  return [...photos.filter((photo) => !photo.upload).map(({ uri }) => uri), ...data];
};

// ticketBookId 가 있으면 수정, 없으면 새로 작성
export const useTicketBookForm = (performanceId: string, ticketBookId?: string) => {
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [performance, setPerformance] = useState<PerformanceDetail | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [attempt, setAttempt] = useState(0);
  const [saving, setSaving] = useState(false);
  const savePending = useRef(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      getDetailPerformanceApi(performanceId),
      ticketBookId ? fetchForm(ticketBookId) : null,
    ])
      .then(([{ data }, saved]) => {
        if (!active) return;
        setPerformance(data);
        if (saved) setForm(saved);
        setStatus('ready');
      })
      .catch(() => {
        if (active) setStatus('error');
      });
    return () => {
      active = false;
    };
  }, [performanceId, ticketBookId, attempt]);

  const retry = useCallback(() => {
    setStatus('loading');
    setAttempt((value) => value + 1);
  }, []);

  const change = (values: Partial<Form>) => setForm((prev) => ({ ...prev, ...values }));

  const addPhotos = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit: MAX_PHOTOS - form.photos.length,
      quality: 0.6, // 서버는 한 번에 10MB 까지 받는다
      preferredAssetRepresentationMode:
        ImagePicker.UIImagePickerPreferredAssetRepresentationMode.Compatible, // HEIC 대신 JPEG
    }).catch(() => null);
    if (!result) {
      Alert.alert('사진을 불러오지 못했어요', '다른 사진을 골라 주세요.');
      return;
    }
    const picked = (result.assets ?? []).map(({ uri, mimeType }, index) => {
      const type = mimeType ?? 'image/jpeg';
      return { uri, upload: { name: `photo${index}.${type.split('/')[1]}`, type } };
    });
    setForm((prev) => ({ ...prev, photos: [...prev.photos, ...picked].slice(0, MAX_PHOTOS) }));
  };

  const removePhoto = (uri: string) =>
    setForm((prev) => ({ ...prev, photos: prev.photos.filter((photo) => photo.uri !== uri) }));

  const submit = async (photos: string[]) => {
    const data = {
      performanceId: Number(performanceId),
      viewDate: toLocalDateTime(form.viewDate),
      castMembers: form.cast.join(', '),
      content: form.content.trim(),
      star: form.star,
      visible: form.visible,
      photos,
    };
    if (ticketBookId) {
      await updateTicketBookApi(ticketBookId, data);
      router.back();
      return;
    }
    await postTicketBookApi(data);
    // 장르는 추천에 쓰는 부가 정보라, 실패해도 이미 저장된 티켓북을 실패로 알리지 않는다
    await postGenreApi(form.genres, data.performanceId).catch(() => {});
    router.dismissTo('/ticket');
  };

  const run = async (task: () => Promise<void>) => {
    if (savePending.current) return;
    savePending.current = true;
    setSaving(true);
    try {
      await task();
    } catch {
      Alert.alert('티켓북을 저장하지 못했어요', '잠시 후 다시 시도해 주세요.');
    } finally {
      savePending.current = false;
      setSaving(false);
    }
  };

  const save = () =>
    run(async () => {
      let photos: string[];
      try {
        photos = await uploadPhotos(form.photos);
      } catch {
        const saved = form.photos.filter((photo) => !photo.upload).map(({ uri }) => uri);
        Alert.alert('사진을 올리지 못했어요', '새로 고른 사진을 빼고 저장할까요?', [
          { text: '취소', style: 'cancel' },
          { text: '사진 빼고 저장', onPress: () => run(() => submit(saved)) },
        ]);
        return;
      }
      await submit(photos);
    });

  const canSave =
    !saving &&
    form.star > 0 &&
    form.content.trim() !== '' &&
    (Boolean(ticketBookId) || form.genres.length > 0);

  return {
    status,
    performance,
    form,
    saving,
    canSave,
    change,
    addPhotos,
    removePhoto,
    save,
    retry,
  };
};
