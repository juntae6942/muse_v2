package muse_kopis.muse.usergenre.application;

import jakarta.transaction.Transactional;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import muse_kopis.muse.auth.oauth.domain.OauthMember;
import muse_kopis.muse.auth.oauth.domain.OauthMemberRepository;
import muse_kopis.muse.performance.domain.Performance;
import muse_kopis.muse.performance.domain.PerformanceRepository;
import muse_kopis.muse.performance.domain.dto.PerformanceResponse;
import muse_kopis.muse.genre.domain.Genre;
import muse_kopis.muse.genre.application.GenreTable;
import muse_kopis.muse.genre.domain.GenreRepository;
import muse_kopis.muse.genre.domain.GenreType;
import muse_kopis.muse.ticketbook.domain.dto.UserGenreEvent;
import muse_kopis.muse.usergenre.domain.UserGenre;
import muse_kopis.muse.usergenre.domain.UserGenreRepository;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class UserGenreService {

    private static final int ONBOARDING_SIZE = 30;

    private final GenreTable genreTable;
    private final GenreRepository genreRepository;
    private final UserGenreRepository userGenreRepository;
    private final PerformanceRepository performanceRepository;
    private final OauthMemberRepository oauthMemberRepository;

    @EventListener
    @Transactional
    public void updateGenre(UserGenreEvent event) {
        OauthMember oauthMember = oauthMemberRepository.getByOauthMemberId(event.memberId());
        Performance performance = performanceRepository.getByPerformanceId(event.performanceId());
        weightUpdate(oauthMember, performance);
    }

    @Transactional
    public void updateGenre(Long memberId, Long performanceId) {
        OauthMember oauthMember = oauthMemberRepository.getByOauthMemberId(memberId);
        Performance performance = performanceRepository.getByPerformanceId(performanceId);
        weightUpdate(oauthMember, performance);
    }

    private void weightUpdate(OauthMember oauthMember, Performance performance) {
        List<Genre> genre = genreRepository.findAllByPerformance(performance);
        UserGenre userGenre = userGenreRepository.findByOauthMember(oauthMember)
                .orElseGet(() -> initGenre(oauthMember));
        try {
            genre.forEach(it -> userGenre.incrementGenreWeight(it.getGenre()));
        } catch (NullPointerException e) {
            log.warn("장르 타입이 NULL 입니다.");
        }
    }

    @Transactional
    public void updateGenres(Long memberId, List<Long> performanceIds) {
        performanceIds.forEach(performanceId -> updateGenre(memberId, performanceId));
    }

    @EventListener
    public UserGenre initGenre(OauthMember oauthMember) {
        return userGenreRepository.save(new UserGenre(oauthMember));
    }

    @Transactional
    public List<PerformanceResponse> showOnboarding() {
        // 장르 표의 위쪽부터, 지역 공연이 여러 개인 작품은 하나만 보여준다
        Map<String, Performance> performances = new HashMap<>();
        performanceRepository.findAll().forEach(performance ->
                genreTable.titleOf(performance.getPerformanceName())
                        .ifPresent(title -> performances.putIfAbsent(title, performance)));
        return genreTable.titles().stream()
                .map(performances::get)
                .filter(Objects::nonNull)
                .limit(ONBOARDING_SIZE)
                .map(PerformanceResponse::from)
                .toList();
    }

    @Transactional
    public List<GenreType> favoriteGenres(Long memberId) {
        OauthMember oauthMember = oauthMemberRepository.getByOauthMemberId(memberId);
        return userGenreRepository.findByOauthMember(oauthMember)
                .map(UserGenre::favorites)
                .orElse(List.of());
    }
}