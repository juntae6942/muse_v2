package muse_kopis.muse.performance.application;

import com.fasterxml.jackson.dataformat.xml.XmlMapper;
import java.io.IOException;
import java.time.Duration;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import muse_kopis.muse.common.api.FetchFailException;
import muse_kopis.muse.performance.domain.dto.Boxofs;
import muse_kopis.muse.performance.domain.dto.Boxofs.Boxof;
import muse_kopis.muse.performance.domain.dto.KOPISPerformanceDetailResponse;
import muse_kopis.muse.performance.domain.dto.KOPISPerformanceDetailResponse.Detail;
import muse_kopis.muse.performance.domain.dto.KOPISPerformanceResponse;
import muse_kopis.muse.performance.domain.dto.KOPISPerformanceResponse.DB;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

/**
 * KOPIS 공연 목록/상세 조회.
 * 제한: 조회 기간 최대 31일, 페이지당 최대 100건, 초당 20회 이상 호출하면 서비스가 중지된다.
 */
@Component
public class KopisClient {

    public static final int MAX_DAYS = 31;
    public static final int MAX_ROWS = 100;
    private static final String MUSICAL = "GGGA";
    private static final String NO_DATA = "04";
    private static final long MIN_INTERVAL_MILLIS = 150; // 초당 약 6회
    private static final DateTimeFormatter DATE = DateTimeFormatter.ofPattern("yyyyMMdd");

    private final String apiUrl;
    private final String boxOfficeUrl;
    private final String apiKey;
    private final RestTemplate restTemplate;
    private final XmlMapper xmlMapper = new XmlMapper();
    private long lastCallAt;

    public KopisClient(
            @Value("${API_URL}") String apiUrl,
            @Value("${API_URL_BOX_OFFICE}") String boxOfficeUrl,
            @Value("${KOPIS_API_KEY}") String apiKey
    ) {
        this.apiUrl = apiUrl;
        this.boxOfficeUrl = boxOfficeUrl;
        this.apiKey = apiKey;
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofSeconds(5));
        factory.setReadTimeout(Duration.ofSeconds(20));
        this.restTemplate = new RestTemplate(factory);
    }

    /** startDate ~ endDate 사이에 공연하는 뮤지컬 목록 한 페이지 */
    public List<DB> fetchMusicals(LocalDate startDate, LocalDate endDate, int page) {
        KOPISPerformanceResponse response = get(
                apiUrl + "?service={key}&stdate={start}&eddate={end}&cpage={page}&rows={rows}&shcate={genre}",
                KOPISPerformanceResponse.class,
                apiKey, startDate.format(DATE), endDate.format(DATE), page, MAX_ROWS, MUSICAL);
        if (response == null || response.db() == null) {
            return List.of();
        }
        response.db().forEach(db -> validate(db.returncode(), db.errmsg()));
        return response.db().stream().filter(db -> db.mt20id() != null).toList();
    }

    public Optional<Detail> fetchDetail(String kopisId) {
        KOPISPerformanceDetailResponse response = get(
                apiUrl + "/{id}?service={key}", KOPISPerformanceDetailResponse.class, kopisId, apiKey);
        if (response == null || response.detail() == null) {
            return Optional.empty();
        }
        response.detail().forEach(detail -> validate(detail.returncode(), detail.errmsg()));
        return response.detail().stream().filter(detail -> detail.mt20id() != null).findFirst();
    }

    /** startDate ~ endDate 예매 순위. 순위가 높은 순서대로 공연 ID 를 돌려준다 */
    public List<String> fetchBoxOfficeIds(LocalDate startDate, LocalDate endDate) {
        Boxofs response = get(
                boxOfficeUrl + "?service={key}&stdate={start}&eddate={end}&catecode={genre}",
                Boxofs.class, apiKey, startDate.format(DATE), endDate.format(DATE), MUSICAL);
        if (response == null) {
            return List.of();
        }
        // 정상 응답은 boxof, 오류 응답은 db 에 담겨 온다
        if (response.db() != null) {
            response.db().forEach(db -> validate(db.returncode(), db.errmsg()));
        }
        if (response.boxof() == null) {
            return List.of();
        }
        return response.boxof().stream()
                .sorted(Comparator.comparingInt(Boxof::rnum))
                .map(Boxof::mt20id)
                .filter(Objects::nonNull)
                .toList();
    }

    // KOPIS 는 오류도 HTTP 200 으로 응답하고 본문의 returncode 로 구분한다
    private void validate(String code, String message) {
        if (code != null && !code.equals("00") && !code.equals(NO_DATA)) {
            throw new FetchFailException("KOPIS 오류 " + code + ": " + message);
        }
    }

    // 예외 메시지에 인증키가 담긴 URL 이 섞이지 않도록 원본 예외의 종류만 남긴다
    private synchronized <T> T get(String url, Class<T> type, Object... variables) {
        waitForNextCall();
        try {
            // 문자열로 받으면 ISO-8859-1 로 해석될 수 있어 바이트로 받아 XML 선언의 인코딩을 따른다
            byte[] body = restTemplate.getForObject(url, byte[].class, variables);
            return body == null ? null : xmlMapper.readValue(body, type);
        } catch (RestClientException | IOException e) {
            throw new FetchFailException("KOPIS 응답을 받지 못했습니다. (" + e.getClass().getSimpleName() + ")");
        }
    }

    private void waitForNextCall() {
        long wait = lastCallAt + MIN_INTERVAL_MILLIS - System.currentTimeMillis();
        if (wait > 0) {
            try {
                Thread.sleep(wait);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                throw new FetchFailException("KOPIS 조회가 중단되었습니다.");
            }
        }
        lastCallAt = System.currentTimeMillis();
    }
}
