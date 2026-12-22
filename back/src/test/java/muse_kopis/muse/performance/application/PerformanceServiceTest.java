package muse_kopis.muse.performance.application;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.LongStream;
import muse_kopis.muse.auth.oauth.domain.OauthMemberRepository;
import muse_kopis.muse.genre.domain.GenreRepository;
import muse_kopis.muse.performance.domain.Performance;
import muse_kopis.muse.performance.domain.PerformanceRepository;
import muse_kopis.muse.performance.domain.dto.PerformanceResponse;
import muse_kopis.muse.usergenre.domain.UserGenreRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class PerformanceServiceTest {

    private final PerformanceRepository performanceRepository = mock(PerformanceRepository.class);
    private final KopisClient kopisClient = mock(KopisClient.class);
    private final PerformanceService performanceService = new PerformanceService(
            performanceRepository, mock(UserGenreRepository.class), mock(OauthMemberRepository.class),
            mock(GenreRepository.class), kopisClient);

    @Test
    @DisplayName("홈의 개막 예정 작품은 7편까지 주고 같은 작품의 지역 공연은 하나로 합친다")
    void upcoming() {
        when(performanceRepository.findUpcoming(any(), anyInt(), any())).thenReturn(List.of(
                performance(1L, "작품1 [서울]"), performance(2L, "작품1 [부산]"), performance(3L, "작품3"),
                performance(4L, "작품4"), performance(5L, "작품5"), performance(6L, "작품6"),
                performance(7L, "작품7"), performance(8L, "작품8"), performance(9L, "작품9")));

        assertThat(performanceService.findUpcomingPerformance(null))
                .extracting(PerformanceResponse::id)
                .containsExactly(1L, 3L, 4L, 5L, 6L, 7L, 8L);
    }

    @Test
    @DisplayName("인기 작품은 홈에 7편, 전체보기에 20편씩 순위대로 준다")
    void popularPages() {
        List<String> ids = LongStream.rangeClosed(1, 25).mapToObj(id -> "PF" + id).toList();
        when(kopisClient.fetchBoxOfficeIds(any(), any())).thenReturn(ids);
        when(performanceRepository.findAllByKopisIdIn(ids)).thenReturn(
                LongStream.rangeClosed(1, 25).mapToObj(id -> performance(26 - id, "작품")).toList());

        assertThat(performanceService.fetchPopularPerformance(null))
                .extracting(PerformanceResponse::id).containsExactly(1L, 2L, 3L, 4L, 5L, 6L, 7L);
        assertThat(performanceService.fetchPopularPerformance(0)).hasSize(20);
        assertThat(performanceService.fetchPopularPerformance(1))
                .extracting(PerformanceResponse::id).containsExactly(21L, 22L, 23L, 24L, 25L);
        assertThat(performanceService.fetchPopularPerformance(2)).isEmpty();
    }

    private Performance performance(Long id, String name) {
        return Performance.builder().id(id).kopisId("PF" + id).performanceName(name)
                .startDate(LocalDate.now()).endDate(LocalDate.now()).castMembers(List.of()).build();
    }
}
