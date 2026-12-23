package muse_kopis.muse.search.application;

import java.util.List;
import java.util.Locale;
import java.util.Set;
import lombok.extern.slf4j.Slf4j;
import muse_kopis.muse.performance.domain.PerformanceRepository;
import muse_kopis.muse.search.domain.SuggestionTrie;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.dao.DataAccessException;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.ZSetOperations.TypedTuple;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

/**
 * 연관 검색어. 검색 횟수는 Redis 에 쌓고, 추천은 메모리의 Trie 에서 바로 꺼낸다.
 * Redis 가 꺼져 있어도 검색 등 다른 기능에는 영향이 없다.
 */
@Slf4j
@Service
public class SearchTermService {

    static final String KEY = "searchTerms";
    private static final int SUGGESTIONS = 5;
    private static final int MAX_LENGTH = 30;

    private final StringRedisTemplate redisTemplate;
    private final PerformanceRepository performanceRepository;
    private final SuggestionTrie trie = new SuggestionTrie(SUGGESTIONS);
    private volatile boolean loaded;

    public SearchTermService(StringRedisTemplate redisTemplate, PerformanceRepository performanceRepository) {
        this.redisTemplate = redisTemplate;
        this.performanceRepository = performanceRepository;
    }

    // 서버가 켜질 때 쌓인 검색어를 읽는다. Redis 가 꺼져 있었다면 1분마다 다시 시도한다
    @EventListener(ApplicationReadyEvent.class)
    @Scheduled(initialDelay = 60_000, fixedDelay = 60_000)
    public void load() {
        if (loaded) {
            return;
        }
        try {
            Set<TypedTuple<String>> terms = redisTemplate.opsForZSet().rangeWithScores(KEY, 0, -1);
            if (terms != null) {
                terms.forEach(term -> trie.put(term.getValue(), term.getScore()));
            }
            loaded = true;
        } catch (DataAccessException e) {
            log.warn("검색어를 불러오지 못했습니다. Redis 를 확인해 주세요: {}", e.getMessage());
        }
    }

    public List<String> suggest(String prefix) {
        String normalized = normalize(prefix);
        return normalized.isEmpty() ? List.of() : trie.suggest(normalized);
    }

    public void record(String term) {
        String normalized = normalize(term);
        // 아무 글자나 남에게 추천되지 않도록, 공연 이름에 들어 있는 검색어만 센다
        if (normalized.isEmpty() || normalized.length() > MAX_LENGTH
                || !performanceRepository.existsByPerformanceNameContains(normalized)) {
            return;
        }
        try {
            Double count = redisTemplate.opsForZSet().incrementScore(KEY, normalized, 1);
            if (count != null) {
                trie.put(normalized, count);
            }
        } catch (DataAccessException e) {
            log.warn("검색어를 저장하지 못했습니다: {}", e.getMessage());
        }
    }

    private String normalize(String text) {
        return text == null ? "" : text.strip().replaceAll("\\s+", " ").toLowerCase(Locale.ROOT);
    }
}
