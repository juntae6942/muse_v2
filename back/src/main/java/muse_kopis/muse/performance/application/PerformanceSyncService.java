package muse_kopis.muse.performance.application;

import java.time.LocalDate;
import java.util.Arrays;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.concurrent.atomic.AtomicBoolean;
import lombok.extern.slf4j.Slf4j;
import muse_kopis.muse.actor.domain.CastMember;
import muse_kopis.muse.actor.domain.CastMemberRepository;
import muse_kopis.muse.common.api.FetchFailException;
import muse_kopis.muse.genre.application.GenreClassifier;
import muse_kopis.muse.performance.domain.Performance;
import muse_kopis.muse.performance.domain.PerformanceRepository;
import muse_kopis.muse.performance.domain.dto.KOPISPerformanceDetailResponse.Detail;
import muse_kopis.muse.performance.domain.dto.KOPISPerformanceResponse.DB;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

/** KOPIS 에서 공연 중이거나 곧 시작하는 뮤지컬을 가져와 저장한다. */
@Slf4j
@Service
public class PerformanceSyncService {

    private static final int PERIODS = 3; // 오늘부터 31일씩 3번 = 약 3개월
    private static final int MAX_FAILURES_IN_A_ROW = 5;

    private final KopisClient kopisClient;
    private final PerformanceService performanceService;
    private final GenreClassifier genreClassifier;
    private final PerformanceRepository performanceRepository;
    private final CastMemberRepository castMemberRepository;
    private final TransactionTemplate transaction;
    private final AtomicBoolean running = new AtomicBoolean();

    public PerformanceSyncService(
            KopisClient kopisClient,
            PerformanceService performanceService,
            GenreClassifier genreClassifier,
            PerformanceRepository performanceRepository,
            CastMemberRepository castMemberRepository,
            PlatformTransactionManager transactionManager
    ) {
        this.kopisClient = kopisClient;
        this.performanceService = performanceService;
        this.genreClassifier = genreClassifier;
        this.performanceRepository = performanceRepository;
        this.castMemberRepository = castMemberRepository;
        this.transaction = new TransactionTemplate(transactionManager);
    }

    /** 저장된 공연이 없으면 서버가 켜질 때 한 번 가져온다. 서버 시작을 막지 않도록 별도 스레드에서 실행한다. */
    @EventListener(ApplicationReadyEvent.class)
    public void syncIfEmpty() {
        if (performanceRepository.count() == 0) {
            Thread.ofVirtual().name("kopis-sync").start(this::sync);
        }
    }

    @Scheduled(cron = "0 0 4 * * *", zone = "Asia/Seoul")
    public void sync() {
        if (!running.compareAndSet(false, true)) {
            return;
        }
        try {
            log.info("KOPIS 공연 수집 시작");
            Set<String> ids = fetchIds();
            int saved = saveAll(ids);
            performanceService.performanceStateUpdate();
            genreClassifier.classify();
            log.info("KOPIS 공연 수집 완료: 조회 {}건, 저장 {}건", ids.size(), saved);
        } catch (Exception e) {
            log.error("KOPIS 공연 수집 실패: {}", e.getMessage());
        } finally {
            running.set(false);
        }
    }

    private Set<String> fetchIds() {
        Set<String> ids = new LinkedHashSet<>(); // 기간이 겹치는 공연은 여러 번 조회된다
        LocalDate start = LocalDate.now();
        for (int i = 0; i < PERIODS; i++) {
            LocalDate end = start.plusDays(KopisClient.MAX_DAYS - 1);
            List<DB> musicals;
            int page = 1;
            do {
                musicals = kopisClient.fetchMusicals(start, end, page++);
                musicals.forEach(musical -> ids.add(musical.mt20id()));
            } while (musicals.size() == KopisClient.MAX_ROWS);
            start = end.plusDays(1);
        }
        return ids;
    }

    // 한 건이 실패해도 나머지는 저장한다. 연달아 실패하면 KOPIS 장애로 보고 멈춘다
    private int saveAll(Set<String> ids) {
        int saved = 0;
        int failuresInARow = 0;
        for (String id : ids) {
            try {
                Detail detail = kopisClient.fetchDetail(id).orElse(null);
                if (detail != null) {
                    transaction.executeWithoutResult(status -> save(detail));
                    saved++;
                }
                failuresInARow = 0;
            } catch (Exception e) {
                log.warn("공연 {} 저장 실패: {}", id, e.getMessage());
                if (++failuresInARow == MAX_FAILURES_IN_A_ROW) {
                    throw new FetchFailException("연속 " + failuresInARow + "건 실패해 중단합니다. 저장된 공연 " + saved + "건");
                }
            }
        }
        return saved;
    }

    private void save(Detail detail) {
        Performance latest = Performance.from(detail);
        // kopisId 가 생기기 전에 저장된 공연은 이름, 공연장, 시작일로 찾아 이어 쓴다
        Performance performance = performanceRepository.findByKopisId(detail.mt20id())
                .or(() -> performanceRepository.findFirstByKopisIdIsNullAndPerformanceNameAndVenueAndStartDate(
                        latest.getPerformanceName(), latest.getVenue(), latest.getStartDate()))
                .map(existing -> existing.updateFrom(latest))
                .orElseGet(() -> performanceRepository.save(latest));

        List<String> names = castNames(detail.cast());
        List<CastMember> current = castMemberRepository.findAllByPerformance(performance);
        if (!names.isEmpty() && !names.equals(current.stream().map(CastMember::getName).toList())) {
            castMemberRepository.deleteAll(current);
            castMemberRepository.saveAll(names.stream()
                    .map(name -> new CastMember(name, "", performance, ""))
                    .toList());
        }
    }   // 동명이인 방지를 위한 actorId 생김에 따른 수정 필요

    // "김세연, 신성진, 최민기 등" -> [김세연, 신성진, 최민기]
    static List<String> castNames(String cast) {
        if (cast == null) {
            return List.of();
        }
        return Arrays.stream(cast.split(","))
                .map(name -> name.replace("\"", "").trim().replaceFirst("\\s+등$", ""))
                .filter(name -> !name.isEmpty())
                .distinct()
                .toList();
    }
}
