package muse_kopis.muse.performance.application;

import jakarta.transaction.Transactional;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.chrono.ChronoLocalDate;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;
import lombok.extern.slf4j.Slf4j;
import muse_kopis.muse.auth.oauth.domain.OauthMember;
import muse_kopis.muse.auth.oauth.domain.OauthMemberRepository;
import muse_kopis.muse.common.api.FetchFailException;
import muse_kopis.muse.performance.domain.Performance;
import muse_kopis.muse.performance.domain.PerformanceRepository;
import muse_kopis.muse.performance.domain.dto.PerformanceResponse;
import muse_kopis.muse.genre.application.GenreTable;
import muse_kopis.muse.genre.domain.Genre;
import muse_kopis.muse.genre.domain.GenreRepository;
import muse_kopis.muse.genre.domain.GenreType;
import muse_kopis.muse.usergenre.domain.UserGenre;
import muse_kopis.muse.usergenre.domain.UserGenreRepository;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.data.domain.PageRequest;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

@Slf4j
@Service
@EnableScheduling
public class PerformanceService {

    private final PerformanceRepository performanceRepository;
    private final UserGenreRepository userGenreRepository;
    private final OauthMemberRepository oauthMemberRepository;
    private final GenreRepository genreRepository;
    private final KopisClient kopisClient;
    private final RestTemplate restTemplate;
    private List<String> popularIds = List.of();
    private LocalDateTime popularFetchedAt;
    private final static int CURATION_SIZE = 7;
    private final static int PAGE_SIZE = 20; // 전체보기 한 페이지. 앱의 PERFORMANCE_PAGE_SIZE 와 같아야 함
    private final static int UPCOMING_MIN_DAYS = 30; // 하루 이틀 하는 지역 공연을 거르기 위한 최소 공연 기간
    private final static String CURRENT = "공연중";
    private final static String COMPLETE = "공연완료";

    public PerformanceService(
            PerformanceRepository performanceRepository,
            UserGenreRepository userGenreRepository,
            OauthMemberRepository oauthMemberRepository,
            GenreRepository genreRepository,
            KopisClient kopisClient
    ) {
        this.performanceRepository = performanceRepository;
        this.userGenreRepository = userGenreRepository;
        this.oauthMemberRepository = oauthMemberRepository;
        this.genreRepository = genreRepository;
        this.kopisClient = kopisClient;
        this.restTemplate = new RestTemplate();
    }

    @Transactional
    public PerformanceResponse findById(Long performanceId) {
        return PerformanceResponse.from(performanceRepository.getByPerformanceId(performanceId));
    }

    @Transactional
    public List<PerformanceResponse> findAllPerformance(Integer page) {
        return performanceRepository.findPerformancesByDate(LocalDate.now(), pageRequest(page))
                .stream()
                .map(PerformanceResponse::from)
                .collect(Collectors.toList());
    }

    @Transactional
    public List<PerformanceResponse> findAllPerformanceBySearch(String search) {
        return performanceRepository.findAllByPerformanceNameContains(search)
                .stream()
                .map(PerformanceResponse::from)
                .collect(Collectors.toList());
    }

    @Transactional
    public List<PerformanceResponse> fetchPopularPerformance(Integer page) {
        List<String> ids = popularKopisIds();
        return performanceRepository.findAllByKopisIdIn(ids).stream()
                .sorted(Comparator.comparingInt(performance -> ids.indexOf(performance.getKopisId())))
                .skip(pageRequest(page).getOffset())
                .limit(pageRequest(page).getPageSize())
                .map(PerformanceResponse::from)
                .toList();
    }

    // 예매 순위는 하루 단위로 집계되므로, 화면을 열 때마다 KOPIS 를 호출하지 않도록 잠시 보관한다
    private synchronized List<String> popularKopisIds() {
        if (popularIds.isEmpty() || popularFetchedAt.isBefore(LocalDateTime.now().minusHours(1))) {
            LocalDate today = LocalDate.now();
            popularIds = kopisClient.fetchBoxOfficeIds(today.minusDays(KopisClient.MAX_DAYS - 1), today);
            popularFetchedAt = LocalDateTime.now();
        }
        return popularIds;
    }

    @Transactional
    public List<PerformanceResponse> findUpcomingPerformance(Integer page) {
        if (page != null) {
            return performanceRepository.findAllByStartDateAfterOrderByStartDateAscIdAsc(
                            LocalDate.now(), pageRequest(page)).stream()
                    .map(PerformanceResponse::from)
                    .toList();
        }
        Set<String> titles = new HashSet<>(); // 같은 작품의 지역 공연은 하나만 보여준다
        return performanceRepository.findUpcoming(LocalDate.now(), UPCOMING_MIN_DAYS,
                        List.of(GenreType.CHILD, GenreType.FAIRY_TALE)).stream()
                .filter(performance -> titles.add(GenreTable.normalize(performance.getPerformanceName())))
                .limit(CURATION_SIZE)
                .map(PerformanceResponse::from)
                .toList();
    }

    @Transactional
    public List<PerformanceResponse> recommendPerformance(Long memberId, Integer page) {
        OauthMember oauthMember = oauthMemberRepository.getByOauthMemberId(memberId);
        UserGenre userGenre = userGenreRepository.getUserGenreByOauthMember(oauthMember);
        List<GenreType> favorites = userGenre.favorites();
        // 좋아하는 장르와 많이 겹칠수록, 그중에서도 순위가 높은 장르일수록 먼저 추천한다
        Map<Performance, Integer> scores = new LinkedHashMap<>();
        genreRepository.findAllByGenreInAndPerformanceState(favorites, CURRENT).stream()
                .collect(Collectors.groupingBy(Genre::getPerformance, LinkedHashMap::new,
                        Collectors.mapping(Genre::getGenre, Collectors.toSet())))
                .forEach((performance, genres) -> scores.put(performance,
                        genres.stream().mapToInt(genre -> favorites.size() - favorites.indexOf(genre)).sum()));
        Set<String> titles = new HashSet<>(); // 같은 작품의 지역 공연은 하나만 보여준다
        return scores.entrySet().stream()
                .sorted(Map.Entry.<Performance, Integer>comparingByValue().reversed()
                        .thenComparing(entry -> entry.getKey().getId())) // 페이지를 넘겨도 순서가 바뀌지 않도록 함
                .map(Map.Entry::getKey)
                .filter(performance -> titles.add(GenreTable.normalize(performance.getPerformanceName())))
                .skip(pageRequest(page).getOffset())
                .limit(pageRequest(page).getPageSize())
                .map(PerformanceResponse::from)
                .toList();
    }

    @Transactional
    public Set<PerformanceResponse> getRandomPerformance(Long memberId) {
        oauthMemberRepository.getByOauthMemberId(memberId);
        // 공연중인 작품이 7개 미만이면 있는 만큼만 반환
        List<Performance> performances = new ArrayList<>(performanceRepository.findAllByState(CURRENT));
        Collections.shuffle(performances);
        return performances.stream()
                .limit(CURATION_SIZE)
                .map(PerformanceResponse::from)
                .collect(Collectors.toSet());
    }

    // page 가 없으면 홈에 보여줄 앞부분만, 있으면 전체보기의 해당 페이지
    private PageRequest pageRequest(Integer page) {
        return page == null ? PageRequest.of(0, CURATION_SIZE) : PageRequest.of(Math.max(page, 0), PAGE_SIZE);
    }

    public ByteArrayResource getPosterImage(Long performanceId) {
        Performance performance = performanceRepository.getByPerformanceId(performanceId);
        String url = performance.getPoster();
        try {
            byte[] imageByte = restTemplate.getForObject(url, byte[].class);
            return new ByteArrayResource(imageByte);
        } catch (Exception e) {
            throw new FetchFailException("이미지를 불러오지 못했습니다.");
        }
    }

    @Transactional
    @Scheduled(cron = "0 0 2 ? * SUN", zone = "Asia/Seoul")
    public void performanceStateUpdate() {
        List<Performance> performances = performanceRepository.findAllByState(CURRENT);
        performances.forEach(performance -> {
            if(performance.getEndDate().isBefore(ChronoLocalDate.from(LocalDateTime.now()))) {
                performance.updateState(COMPLETE);
            }
        });
        performanceRepository.saveAll(performances);
    }
}
