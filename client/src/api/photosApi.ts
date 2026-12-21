import { PHOTO_URL } from '@/constants/api';

import { formDataPost } from './base';

export const postPhotosApi = (data: FormData) => formDataPost(PHOTO_URL.upload, data);
