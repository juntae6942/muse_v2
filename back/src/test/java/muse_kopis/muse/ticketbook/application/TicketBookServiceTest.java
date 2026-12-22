package muse_kopis.muse.ticketbook.application;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.when;

import java.time.LocalDateTime;
import java.util.List;
import muse_kopis.muse.auth.oauth.domain.OauthMember;
import muse_kopis.muse.auth.oauth.domain.OauthMemberRepository;
import muse_kopis.muse.common.ticketbook.NotFoundTicketBookException;
import muse_kopis.muse.performance.domain.Performance;
import muse_kopis.muse.photo.application.PhotoService;
import muse_kopis.muse.photo.domain.PhotoRepository;
import muse_kopis.muse.review.domain.Review;
import muse_kopis.muse.ticketbook.domain.TicketBook;
import muse_kopis.muse.ticketbook.domain.TicketBookRepository;
import muse_kopis.muse.ticketbook.domain.dto.TicketBookResponse;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class TicketBookServiceTest {

    @Mock private OauthMemberRepository oauthMemberRepository;
    @Mock private TicketBookRepository ticketBookRepository;
    @Mock private PhotoRepository photoRepository;
    @Mock private PhotoService photoService;
    @InjectMocks private TicketBookService ticketBookService;

    private final OauthMember owner = OauthMember.builder().id(1L).username("주인").build();

    @BeforeEach
    void setUp() {
        lenient().when(photoRepository.findAllByTicketBook(any())).thenReturn(List.of());
    }

    @Test
    void 공유_페이지에는_공개한_티켓북만_나온다() {
        when(ticketBookRepository.findAllByIdentifier("link"))
                .thenReturn(List.of(ticketBook(1L, true, "link"), ticketBook(2L, false, "link"), ticketBook(3L, null, "link")));

        var page = ticketBookService.findByIdentifier("link");

        assertThat(page.username()).isEqualTo("주인");
        assertThat(page.ticketBooks()).extracting(TicketBookResponse::id).containsExactly(1L);
    }

    @Test
    void 다른_사람의_티켓북은_조회할_수_없다() {
        when(ticketBookRepository.getByTicketBookId(1L)).thenReturn(ticketBook(1L, true, null));

        assertThat(ticketBookService.getTicketBook(1L, 1L).id()).isEqualTo(1L);
        assertThatThrownBy(() -> ticketBookService.getTicketBook(2L, 1L))
                .isInstanceOf(NotFoundTicketBookException.class);
    }

    @Test
    void 이미_공유했다면_새_티켓북도_같은_링크를_쓴다() {
        TicketBook added = ticketBook(1L, true, null);
        when(oauthMemberRepository.getByOauthMemberId(1L)).thenReturn(owner);
        when(ticketBookRepository.findAllByOauthMember(owner)).thenReturn(List.of(added, ticketBook(2L, true, "link")));

        assertThat(ticketBookService.generateLink(1L)).isEqualTo("link");
        assertThat(added.getIdentifier()).isEqualTo("link");
    }

    private TicketBook ticketBook(Long id, Boolean visible, String identifier) {
        return TicketBook.builder()
                .id(id)
                .viewDate(LocalDateTime.of(2026, 12, 22, 19, 30))
                .oauthMember(owner)
                .identifier(identifier)
                .review(new Review(owner, Performance.builder().id(10L).build(), "후기", 5, visible))
                .build();
    }
}
