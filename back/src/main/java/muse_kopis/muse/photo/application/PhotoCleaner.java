package muse_kopis.muse.photo.application;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionalEventListener;

@Slf4j
@Component
@RequiredArgsConstructor
public class PhotoCleaner {

    private final PhotoService photoService;

    /** 되돌릴 수 없는 파일 삭제는 DB 커밋 뒤에 한다. 한 장이 실패해도 나머지는 지우고, 실패한 파일은 로그로 남긴다 */
    @TransactionalEventListener
    public void deleteFiles(PhotosDeletedEvent event) {
        event.urls().forEach(url -> {
            try {
                photoService.deleteImage(url);
            } catch (RuntimeException e) {
                log.error("사진 파일 삭제 실패, 직접 삭제 필요: {}", url);
            }
        });
    }
}
