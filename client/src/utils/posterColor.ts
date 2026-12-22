import { Image } from 'expo-image';

import { getPosterSource } from '@/api/performanceApi';

type RGB = [number, number, number];

export interface PosterColor {
  color: string;
  light: boolean; // 밝은 색이라 위에 올리는 것은 어두워야 한다
}

const DIGITS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz#$%*+,-.:;=?@[]^_{|}~';
const decode83 = (text: string) =>
  [...text].reduce((value, digit) => value * 83 + DIGITS.indexOf(digit), 0);

const toLinear = (value: number) => {
  const v = value / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};
const toSrgb = (value: number) => {
  const v = Math.max(0, Math.min(1, value));
  return Math.round((v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055) * 255);
};

// blurhash(https://github.com/woltapp/blurhash)를 작은 이미지의 픽셀로 되돌린다
export const decodeBlurhash = (hash: string, width = 18, height = 24): RGB[] => {
  const size = decode83(hash[0]);
  const columns = (size % 9) + 1;
  const rows = Math.floor(size / 9) + 1;
  const max = (decode83(hash[1]) + 1) / 166;

  const factors = Array.from({ length: columns * rows }, (_, i): RGB => {
    if (i === 0) {
      const dc = decode83(hash.slice(2, 6));
      return [toLinear(dc >> 16), toLinear((dc >> 8) & 255), toLinear(dc & 255)];
    }
    const ac = decode83(hash.slice(4 + i * 2, 6 + i * 2));
    return [Math.floor(ac / 361), Math.floor(ac / 19) % 19, ac % 19].map((digit) => {
      const v = (digit - 9) / 9;
      return Math.sign(v) * v * v * max;
    }) as RGB;
  });

  return Array.from({ length: width * height }, (_, index) => {
    const x = index % width;
    const y = Math.floor(index / width);
    const pixel: RGB = [0, 0, 0];
    factors.forEach((factor, i) => {
      const basis =
        Math.cos((Math.PI * x * (i % columns)) / width) *
        Math.cos((Math.PI * y * Math.floor(i / columns)) / height);
      for (let c = 0; c < 3; c += 1) pixel[c] += factor[c] * basis;
    });
    return pixel.map(toSrgb) as RGB;
  });
};

const hueOf = ([r, g, b]: RGB) => {
  const max = Math.max(r, g, b);
  const chroma = max - Math.min(r, g, b);
  if (max === r) return (((g - b) / chroma + 6) % 6) * 60;
  return (max === g ? (b - r) / chroma + 2 : (r - g) / chroma + 4) * 60;
};

const HUE_GROUPS = 12;
const MIN_CHROMA = 40; // 이보다 옅으면 흰색, 회색, 검은색으로 본다
const MIN_COLORFUL = 0.1; // 색 있는 부분이 이만큼은 있어야 그 색을 쓴다
const LIGHT = 0.3; // 이보다 밝으면 흰색이 잘 안 보인다
const MAX_LUMINANCE = 0.75; // 흰 배경에 묻히지 않을 밝기

// 가장 많이 쓰인 색조를 고른 뒤, 그중 선명한 픽셀 위주로 평균을 낸다. 흑백 포스터면 전체 평균을 쓴다
export const pickColor = (pixels: RGB[]): PosterColor => {
  const groups = Array.from({ length: HUE_GROUPS }, () => ({ weight: 0, vivid: 0, sum: [0, 0, 0] }));
  let colorful = 0;
  for (const pixel of pixels) {
    const chroma = Math.max(...pixel) - Math.min(...pixel);
    if (chroma < MIN_CHROMA) continue;
    colorful += 1;
    const group = groups[Math.round(hueOf(pixel) / (360 / HUE_GROUPS)) % HUE_GROUPS];
    const vivid = chroma ** 4;
    group.weight += chroma;
    group.vivid += vivid;
    pixel.forEach((value, c) => (group.sum[c] += value * vivid));
  }

  const top = groups.reduce((a, b) => (b.weight > a.weight ? b : a));
  const color =
    colorful >= pixels.length * MIN_COLORFUL
      ? top.sum.map((value) => value / top.vivid)
      : [0, 1, 2].map((c) => pixels.reduce((sum, pixel) => sum + pixel[c], 0) / pixels.length);

  const linear = color.map(toLinear);
  const luminance = 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
  const darken = Math.min(1, MAX_LUMINANCE / Math.max(luminance, 0.001));
  return {
    color: `rgb(${linear.map((value) => toSrgb(value * darken)).join(', ')})`,
    light: luminance > LIGHT,
  };
};

const cache = new Map<number, Promise<PosterColor>>();

// 포스터 대표색. 한 번 구한 색은 앱이 켜져 있는 동안 다시 쓴다
export const getPosterColor = (performanceId: number) => {
  let color = cache.get(performanceId);
  if (!color) {
    color = Image.loadAsync(getPosterSource(performanceId), { maxWidth: 100 })
      .then((image) => Image.generateBlurhashAsync(image, [9, 9]))
      .then((hash) => {
        if (!hash) throw new Error('포스터 색을 구하지 못함');
        return pickColor(decodeBlurhash(hash));
      });
    cache.set(performanceId, color);
    color.catch(() => cache.delete(performanceId)); // 다음에 다시 시도
  }
  return color;
};
