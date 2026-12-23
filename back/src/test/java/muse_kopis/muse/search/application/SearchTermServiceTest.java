package muse_kopis.muse.search.application;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyDouble;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import muse_kopis.muse.performance.domain.PerformanceRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.data.redis.RedisConnectionFailureException;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.ZSetOperations;

class SearchTermServiceTest {

    @SuppressWarnings("unchecked")
    private final ZSetOperations<String, String> zSet = mock(ZSetOperations.class);
    private final StringRedisTemplate redisTemplate = mock(StringRedisTemplate.class);
    private final PerformanceRepository performanceRepository = mock(PerformanceRepository.class);
    private final SearchTermService service = new SearchTermService(redisTemplate, performanceRepository);

    @Test
    @DisplayName("공연 이름에 있는 검색어만 다듬어서 센다")
    void record() {
        when(redisTemplate.opsForZSet()).thenReturn(zSet);
        when(performanceRepository.existsByPerformanceNameContains("sweeney todd")).thenReturn(true);
        when(zSet.incrementScore(SearchTermService.KEY, "sweeney todd", 1)).thenReturn(1.0);

        service.record("  Sweeney   TODD ");
        service.record("없는 공연");
        service.record("가".repeat(31));

        assertThat(service.suggest("SWEE")).containsExactly("sweeney todd");
        verify(zSet, never()).incrementScore(SearchTermService.KEY, "없는 공연", 1);
    }

    @Test
    @DisplayName("Redis 가 꺼져 있어도 예외를 던지지 않는다")
    void redisDown() {
        when(redisTemplate.opsForZSet()).thenThrow(new RedisConnectionFailureException("down"));
        when(performanceRepository.existsByPerformanceNameContains(anyString())).thenReturn(true);

        service.load();
        service.record("레베카");

        assertThat(service.suggest("레")).isEmpty();
        verify(zSet, never()).incrementScore(any(), any(), anyDouble());
    }
}
