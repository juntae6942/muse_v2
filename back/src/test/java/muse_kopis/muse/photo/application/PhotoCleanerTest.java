package muse_kopis.muse.photo.application;

import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;

import java.util.List;
import org.junit.jupiter.api.Test;

class PhotoCleanerTest {

    @Test
    void 한_장이_실패해도_나머지_사진을_지운다() {
        PhotoService photoService = mock(PhotoService.class);
        doThrow(new RuntimeException()).when(photoService).deleteImage("a");

        new PhotoCleaner(photoService).deleteFiles(new PhotosDeletedEvent(List.of("a", "b")));

        verify(photoService).deleteImage("b");
    }
}
