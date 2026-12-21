/* eslint-disable import/no-named-as-default-member -- axios.create 는 axios 공식 사용법 */
import axios, { type AxiosRequestConfig, type InternalAxiosRequestConfig } from 'axios';

import { API_BASE_URL } from '@/constants/api';
import store from '@/store/store';

const withToken = (config: InternalAxiosRequestConfig) => {
  const token = store.getState().user.value.token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
};

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 100000,
  headers: { 'Content-Type': 'application/json' },
});

const formDataClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 50000,
  headers: { 'Content-Type': 'multipart/form-data' },
});

axiosClient.interceptors.request.use(withToken);
formDataClient.interceptors.request.use(withToken);

export const get = <T = unknown>(url: string, config?: AxiosRequestConfig) =>
  axiosClient.get<T>(url, config);

export const post = <T = unknown>(url: string, data?: unknown) =>
  axiosClient.post<T>(url, data);

export const del = <T = unknown>(url: string, data?: unknown) =>
  axiosClient.delete<T>(url, { data });

export const patch = <T = unknown>(url: string, data?: unknown) =>
  axiosClient.patch<T>(url, data);

export const formDataPost = <T = unknown>(url: string, data?: FormData) =>
  formDataClient.post<T>(url, data);

export const formDataPatch = <T = unknown>(url: string, data?: FormData) =>
  formDataClient.patch<T>(url, data);

// 웹에서는 포스터를 blob 으로 받았지만, RN 에서는 이미지 URL 을 expo-image 에
// headers 와 함께 넘기는 방식이 더 자연스러움
export const authorizedImageSource = (path: string) => {
  const token = store.getState().user.value.token;
  return {
    uri: `${API_BASE_URL}${path}`,
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  };
};
