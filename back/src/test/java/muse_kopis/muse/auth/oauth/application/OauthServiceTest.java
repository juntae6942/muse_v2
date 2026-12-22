package muse_kopis.muse.auth.oauth.application;

import static org.mockito.Mockito.inOrder;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import muse_kopis.muse.actor.domain.FavoriteActorRepository;
import muse_kopis.muse.auth.oauth.domain.OauthMember;
import muse_kopis.muse.auth.oauth.domain.OauthMemberRepository;
import muse_kopis.muse.heart.domain.HeartRepository;
import muse_kopis.muse.photo.application.PhotosDeletedEvent;
import muse_kopis.muse.photo.domain.PhotoRepository;
import muse_kopis.muse.review.domain.ReviewRepository;
import muse_kopis.muse.ticketbook.domain.TicketBookRepository;
import muse_kopis.muse.usergenre.domain.UserGenreRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InOrder;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.ApplicationEventPublisher;

@ExtendWith(MockitoExtension.class)
class OauthServiceTest {

    @Mock private OauthMemberRepository oauthMemberRepository;
    @Mock private HeartRepository heartRepository;
    @Mock private TicketBookRepository ticketBookRepository;
    @Mock private PhotoRepository photoRepository;
    @Mock private ReviewRepository reviewRepository;
    @Mock private UserGenreRepository userGenreRepository;
    @Mock private FavoriteActorRepository favoriteActorRepository;
    @Mock private ApplicationEventPublisher eventPublisher;
    @InjectMocks private OauthService oauthService;

    @Test
    void 외래_키를_가진_데이터부터_지우고_사진_파일_삭제를_요청한다() {
        OauthMember member = OauthMember.builder().id(1L).build();
        when(oauthMemberRepository.getByOauthMemberId(1L)).thenReturn(member);
        when(photoRepository.findUrlsByOauthMember(member)).thenReturn(List.of("https://s3/a.png"));

        oauthService.deleteUser(1L);

        InOrder order = inOrder(photoRepository, ticketBookRepository, reviewRepository,
                favoriteActorRepository, userGenreRepository, oauthMemberRepository);
        order.verify(photoRepository).findUrlsByOauthMember(member);
        order.verify(photoRepository).deleteAllByOauthMember(member);
        order.verify(ticketBookRepository).deleteAllByOauthMember(member);
        order.verify(reviewRepository).deleteAllByOauthMember(member);
        order.verify(favoriteActorRepository).deleteAllByOauthMember(member);
        order.verify(userGenreRepository).deleteAllByOauthMember(member);
        order.verify(oauthMemberRepository).delete(member);
        verify(heartRepository).deleteAllByOauthMember(member);
        verify(eventPublisher).publishEvent(new PhotosDeletedEvent(List.of("https://s3/a.png")));
    }
}
