package muse_kopis.muse.ticketbook.presentation;

import io.swagger.v3.oas.annotations.Operation;
import java.util.UUID;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

// 메신저는 musee:// 주소를 링크로 만들어 주지 않으므로, http(s) 주소로 이 페이지를 열어 앱으로 넘긴다
@RestController
public class SharePageController {

    // client/app.json 의 scheme 과 client/src/app/shared/[id].tsx 경로에 맞춘 앱 딥링크
    private static final String PAGE = """
            <!DOCTYPE html>
            <html lang="ko">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1">
                <meta name="robots" content="noindex">
                <meta property="og:title" content="MUSEE 티켓북">
                <meta property="og:description" content="공연의 순간을 담은 티켓북을 구경해보세요">
                <title>MUSEE 티켓북</title>
                <style>
                    body { margin: 0; min-height: 100vh; display: flex; flex-direction: column;
                           align-items: center; justify-content: center; font-family: -apple-system, sans-serif;
                           color: #212121; text-align: center; }
                    a { margin: 24px 0 16px; padding: 16px 32px; border-radius: 10px; background: #001F42;
                        color: #fff; text-decoration: none; font-weight: 600; }
                    small { color: #767676; }
                </style>
            </head>
            <body>
                <strong>티켓북을 공유받았어요</strong>
                <a href="musee://shared/%s">MUSEE 앱에서 열기</a>
                <small>MUSEE 앱이 설치되어 있어야 볼 수 있어요</small>
            </body>
            </html>
            """;

    @Operation(summary = "티켓북 공유 안내 페이지",
            description = "공유 링크를 브라우저로 열면 앱의 공유 화면으로 넘어가는 버튼을 보여줍니다.")
    @GetMapping(value = "/share/{identifier}", produces = MediaType.TEXT_HTML_VALUE + ";charset=UTF-8")
    public String sharePage(@PathVariable UUID identifier) {
        return PAGE.formatted(identifier);
    }
}
