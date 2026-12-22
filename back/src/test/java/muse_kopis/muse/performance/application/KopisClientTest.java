package muse_kopis.muse.performance.application;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.sun.net.httpserver.HttpServer;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import muse_kopis.muse.common.api.FetchFailException;
import muse_kopis.muse.performance.domain.Performance;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class KopisClientTest {

    private static final String XML = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>";
    private static final LocalDate TODAY = LocalDate.of(2026, 12, 1);

    private HttpServer server;
    private KopisClient client;
    private volatile String body;
    private volatile String query;

    @BeforeEach
    void setUp() throws Exception {
        server = HttpServer.create(new InetSocketAddress(InetAddress.getLoopbackAddress(), 0), 0);
        server.createContext("/", exchange -> {
            query = exchange.getRequestURI().getQuery();
            byte[] bytes = body.getBytes(StandardCharsets.UTF_8);
            exchange.getResponseHeaders().add("Content-Type", "application/xml");
            exchange.sendResponseHeaders(200, bytes.length);
            exchange.getResponseBody().write(bytes);
            exchange.close();
        });
        server.start();
        String url = "http://localhost:" + server.getAddress().getPort();
        client = new KopisClient(url + "/pblprfr", url + "/boxoffice", "secret-key");
    }

    @AfterEach
    void tearDown() {
        server.stop(0);
    }

    @Test
    void 목록을_읽는다() {
        body = XML + "<dbs><db><mt20id>PF1</mt20id><prfnm>한글 공연</prfnm><새필드>x</새필드></db></dbs>";

        var musicals = client.fetchMusicals(TODAY, TODAY.plusDays(30), 2);

        assertThat(musicals).singleElement().satisfies(db -> {
            assertThat(db.mt20id()).isEqualTo("PF1");
            assertThat(db.prfnm()).isEqualTo("한글 공연");
        });
        assertThat(query).contains("stdate=20261201", "eddate=20261231", "cpage=2", "rows=100", "shcate=GGGA");
    }

    @Test
    void 결과가_없으면_빈_목록이다() {
        for (String empty : new String[]{"<dbs/>", "<dbs></dbs>", "<dbs>\n</dbs>",
                "<dbs><db><returncode>04</returncode><errmsg>NODATA ERROR</errmsg></db></dbs>"}) {
            body = XML + empty;
            assertThat(client.fetchMusicals(TODAY, TODAY, 1)).as(empty).isEmpty();
            assertThat(client.fetchDetail("PF1")).as(empty).isEmpty();
        }
    }

    @Test
    void 인증키_오류는_이유를_알려주고_키는_노출하지_않는다() {
        body = XML + "<dbs><db><returncode>02</returncode><errmsg>SERVICE KEY IS NOT REGISTERED ERROR</errmsg></db></dbs>";
        assertThatThrownBy(() -> client.fetchMusicals(TODAY, TODAY, 1))
                .isInstanceOf(FetchFailException.class)
                .hasMessageContaining("02").hasMessageContaining("SERVICE KEY");

        server.stop(0);
        assertThatThrownBy(() -> client.fetchDetail("PF1"))
                .isInstanceOf(FetchFailException.class).hasMessageNotContaining("secret-key");
    }

    @Test
    void 예매_순위대로_공연_ID를_읽는다() {
        body = XML + "<boxofs><boxof><rnum>2</rnum><mt20id>PF2</mt20id><prfnm>둘</prfnm></boxof>"
                + "<boxof><rnum>1</rnum><mt20id>PF1</mt20id></boxof></boxofs>";
        assertThat(client.fetchBoxOfficeIds(TODAY.minusDays(30), TODAY)).containsExactly("PF1", "PF2");
        assertThat(query).contains("stdate=20261101", "eddate=20261201", "catecode=GGGA");

        body = XML + "<boxofs/>";
        assertThat(client.fetchBoxOfficeIds(TODAY, TODAY)).isEmpty();

        body = XML + "<dbs><db><returncode>02</returncode><errmsg>SERVICE KEY</errmsg></db></dbs>";
        assertThatThrownBy(() -> client.fetchBoxOfficeIds(TODAY, TODAY))
                .isInstanceOf(FetchFailException.class).hasMessageContaining("02");
    }

    @Test
    void 상세의_출연진과_긴_안내문을_처리한다() {
        body = XML + "<dbs><db><mt20id>PF1</mt20id><prfnm>공연</prfnm><prfpdfrom>2026.12.01</prfpdfrom>"
                + "<prfpdto>2026.12.31</prfpdto><prfcast>김세연, 신성진 등</prfcast><prfcrew>제작진</prfcrew>"
                + "<pcseguidance>" + "가".repeat(400) + "</pcseguidance><sty> </sty>"
                + "<styurls><styurl>a</styurl><styurl>b</styurl></styurls></db></dbs>";

        var detail = client.fetchDetail("PF1").orElseThrow();

        assertThat(PerformanceSyncService.castNames(detail.cast())).containsExactly("김세연", "신성진");
        assertThat(PerformanceSyncService.castNames(" ")).isEmpty();
        assertThat(Performance.from(detail).getPrice()).hasSize(255);
    }
}
