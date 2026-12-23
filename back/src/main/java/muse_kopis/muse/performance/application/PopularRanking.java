package muse_kopis.muse.performance.application;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import lombok.extern.slf4j.Slf4j;
import muse_kopis.muse.common.api.FetchFailException;
import org.springframework.dao.DataAccessException;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/**
 * KOPIS 예매 순위. 백그라운드에서만 KOPIS 를 부르고 Redis 에 저장하며, 요청은 메모리의 값을 바로 읽는다.
 * KOPIS 가 느리거나 막혀도 요청은 기다리지 않고 마지막으로 받은 순위를 그대로 보여준다.
 */
@Slf4j
@Component
public class PopularRanking {

    static final String KEY = "popular:kopisIds";
    // 이 키가 살아 있는 동안에는 어느 서버도 KOPIS 를 다시 부르지 않는다
    static final String NEXT_KEY = "popular:nextRefresh";
    static final Duration REFRESH_AFTER_SUCCESS = Duration.ofHours(1);
    static final Duration RETRY_AFTER_FAILURE = Duration.ofMinutes(10);

    private final KopisClient kopisClient;
    private final StringRedisTemplate redisTemplate;
    private volatile List<String> ids = List.of();
    private Instant nextWithoutRedis = Instant.MIN; // Redis 가 꺼져 있을 때만 쓴다

    public PopularRanking(KopisClient kopisClient, StringRedisTemplate redisTemplate) {
        this.kopisClient = kopisClient;
        this.redisTemplate = redisTemplate;
    }

    /** 순위가 높은 순서의 공연 ID. 아직 받은 적이 없으면 비어 있다 */
    public List<String> ids() {
        return ids;
    }

    @Scheduled(fixedDelay = 60_000)
    public synchronized void refresh() {
        loadSaved(); // 다른 서버나 재시작 전에 저장한 순위
        if (!takeTurn()) {
            return;
        }
        try {
            LocalDate today = LocalDate.now();
            List<String> fetched = kopisClient.fetchBoxOfficeIds(today.minusDays(KopisClient.MAX_DAYS - 1), today);
            if (!fetched.isEmpty()) {
                ids = fetched;
                save(fetched);
            }
        } catch (FetchFailException e) {
            log.warn("예매 순위를 갱신하지 못해 이전 순위를 유지합니다: {}", e.getMessage());
        }
    }

    private void loadSaved() {
        try {
            String saved = redisTemplate.opsForValue().get(KEY);
            if (saved != null && !saved.isBlank()) {
                ids = List.of(saved.split(","));
            }
        } catch (DataAccessException e) {
            log.warn("저장된 예매 순위를 읽지 못했습니다: {}", e.getMessage());
        }
    }

    // 먼저 짧은 시간으로 잡아 두고, 성공하면 늘린다. 실패하면 그 시간이 곧 재시도 간격이 된다
    private boolean takeTurn() {
        try {
            return Boolean.TRUE.equals(
                    redisTemplate.opsForValue().setIfAbsent(NEXT_KEY, "1", RETRY_AFTER_FAILURE));
        } catch (DataAccessException e) {
            if (Instant.now().isBefore(nextWithoutRedis)) {
                return false;
            }
            nextWithoutRedis = Instant.now().plus(RETRY_AFTER_FAILURE);
            return true;
        }
    }

    private void save(List<String> fetched) {
        nextWithoutRedis = Instant.now().plus(REFRESH_AFTER_SUCCESS);
        try {
            redisTemplate.opsForValue().set(KEY, String.join(",", fetched));
            redisTemplate.expire(NEXT_KEY, REFRESH_AFTER_SUCCESS);
        } catch (DataAccessException e) {
            log.warn("예매 순위를 저장하지 못했습니다: {}", e.getMessage());
        }
    }
}
