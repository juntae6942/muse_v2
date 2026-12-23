package muse_kopis.muse.performance.application;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import muse_kopis.muse.common.api.FetchFailException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.data.redis.RedisConnectionFailureException;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.ValueOperations;

class PopularRankingTest {

    private final KopisClient kopisClient = mock(KopisClient.class);
    private final StringRedisTemplate redisTemplate = mock(StringRedisTemplate.class);
    @SuppressWarnings("unchecked")
    private final ValueOperations<String, String> values = mock(ValueOperations.class);
    private final PopularRanking ranking = new PopularRanking(kopisClient, redisTemplate);

    @BeforeEach
    void setUp() {
        when(redisTemplate.opsForValue()).thenReturn(values);
    }

    @Test
    @DisplayName("갱신할 차례면 KOPIS 에서 받아 Redis 에 저장하고 다음 갱신을 1시간 뒤로 미룬다")
    void refresh() {
        when(values.setIfAbsent(PopularRanking.NEXT_KEY, "1", PopularRanking.RETRY_AFTER_FAILURE)).thenReturn(true);
        when(kopisClient.fetchBoxOfficeIds(any(), any())).thenReturn(List.of("PF2", "PF1"));

        ranking.refresh();

        assertThat(ranking.ids()).containsExactly("PF2", "PF1");
        verify(values).set(PopularRanking.KEY, "PF2,PF1");
        verify(redisTemplate).expire(PopularRanking.NEXT_KEY, PopularRanking.REFRESH_AFTER_SUCCESS);
    }

    @Test
    @DisplayName("KOPIS 가 실패하면 저장해 둔 순위를 유지하고 덮어쓰지 않는다")
    void keepPreviousOnFailure() {
        when(values.get(PopularRanking.KEY)).thenReturn("PF1,PF2");
        when(values.setIfAbsent(PopularRanking.NEXT_KEY, "1", PopularRanking.RETRY_AFTER_FAILURE)).thenReturn(true);
        when(kopisClient.fetchBoxOfficeIds(any(), any())).thenThrow(new FetchFailException("차단"));

        ranking.refresh();

        assertThat(ranking.ids()).containsExactly("PF1", "PF2");
        verify(values, never()).set(anyString(), anyString());
    }

    @Test
    @DisplayName("갱신할 차례가 아니면 KOPIS 를 부르지 않는다")
    void skipWhenNotDue() {
        when(values.get(PopularRanking.KEY)).thenReturn("PF1");

        ranking.refresh();

        assertThat(ranking.ids()).containsExactly("PF1");
        verify(kopisClient, never()).fetchBoxOfficeIds(any(), any());
    }

    @Test
    @DisplayName("Redis 가 꺼져 있어도 순위를 받고, 매번 다시 부르지는 않는다")
    void withoutRedis() {
        when(redisTemplate.opsForValue()).thenThrow(new RedisConnectionFailureException("down"));
        when(kopisClient.fetchBoxOfficeIds(any(), any())).thenReturn(List.of("PF1"));

        ranking.refresh();
        ranking.refresh();

        assertThat(ranking.ids()).containsExactly("PF1");
        verify(kopisClient, times(1)).fetchBoxOfficeIds(any(), any());
    }
}
