package muse_kopis.muse.usergenre.presentation;

import io.swagger.v3.oas.annotations.Operation;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import muse_kopis.muse.auth.Auth;
import muse_kopis.muse.auth.oauth.application.OauthService;
import muse_kopis.muse.genre.domain.GenreType;
import muse_kopis.muse.performance.domain.dto.Onboarding;
import muse_kopis.muse.performance.domain.dto.PerformanceResponse;
import muse_kopis.muse.usergenre.application.UserGenreService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("/users/genre")
public class UserGenreController {

    private final UserGenreService userGenreService;
    private final OauthService oauthService;

    @Operation(summary = "내 취향 장르",
            description = "좋아하는 장르를 순서대로 최대 3개 보여줍니다. 취향 분석 전이면 비어 있습니다.")
    @GetMapping
    public ResponseEntity<List<GenreType>> favoriteGenres(@Auth Long memberId) {
        return ResponseEntity.ok().body(userGenreService.favoriteGenres(memberId));
    }

    /**
     * @apiNote Performance Onboarding
     * @return List<PerformanceResponse>
     */
    @Operation(summary = "온보딩",
            description = "온보딩 화면을 보여줍니다.")
    @GetMapping("/onboarding")
    public ResponseEntity<List<PerformanceResponse>> showOnboarding() {
        return ResponseEntity.ok().body(userGenreService.showOnboarding());
    }

    /**
     * @apiNote Write Performance Onboarding
     * @param Long memberId (JWT Token)
     * @param Onboarding onboarding
     * @return String
     */
    @Operation(summary = "온보딩",
            description = "온보딩 내용을 등록합니다., 공연 아이디를 받아옵니다.")
    @PostMapping("/onboarding")
    public ResponseEntity<String> updateUserGenre(@Auth Long memberId, @RequestBody Onboarding onboarding) {
        String username = oauthService.updateUsername(memberId, onboarding.username());
        userGenreService.updateGenres(memberId, onboarding.performanceIds());
        // 취향 저장에 실패하면 다음 로그인 때 온보딩을 다시 보여주도록 마지막에 바꾼다
        oauthService.updateUserState(memberId);
        return ResponseEntity.ok().body(username);
    }
}
