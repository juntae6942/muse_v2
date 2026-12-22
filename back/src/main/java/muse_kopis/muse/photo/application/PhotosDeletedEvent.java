package muse_kopis.muse.photo.application;

import java.util.List;

/** DB 에서 지워져 더 이상 쓰지 않는 사진 파일들 */
public record PhotosDeletedEvent(List<String> urls) {
}
