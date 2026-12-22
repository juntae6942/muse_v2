package muse_kopis.muse.auth.oauth.presentation;

import io.swagger.v3.oas.annotations.Operation;
import jakarta.servlet.http.HttpServletResponse;
import java.net.URI;
import java.util.Optional;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import lombok.SneakyThrows;
import lombok.extern.slf4j.Slf4j;
import muse_kopis.muse.auth.Auth;
import muse_kopis.muse.auth.oauth.domain.dto.LoginResponse;
import muse_kopis.muse.auth.jwt.JwtService;
import muse_kopis.muse.auth.oauth.application.OauthService;
import muse_kopis.muse.auth.oauth.domain.OauthServerType;
import muse_kopis.muse.auth.oauth.domain.dto.LoginDto;
import muse_kopis.muse.auth.oauth.domain.dto.UserInfo;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.util.UriComponentsBuilder;

@Slf4j
@RequiredArgsConstructor
@RequestMapping("/oauth")
@RestController
public class OauthController {

    // client/app.json 의 scheme 과 client/src/app/oauth/redirected/kakao.tsx 경로에 맞춘 앱 딥링크
    private static final String APP_KAKAO_REDIRECT_URI = "musee://oauth/redirected/kakao";

    private final OauthService oauthService;
    private final JwtService jwtService;

    /**
     * @apiNote AuthCode Redirect URL, AuthCode 얻기위한 URL redirect
     * @param OauthServerType oauthServerType
     * @param UUID state (앱이 만든 무작위 값. 콜백에서 그대로 돌려받아 앱이 비교)
     * @return Void
     */
    @Operation(summary = "AuthCode Redirect URL 발급",
            description = "AuthCode를 발급하여 Redirect URL에 추가하여 Redirect 시킵니다.")
    @SneakyThrows
    @GetMapping("/{oauthServerType}")
    public ResponseEntity<Void> redirectAuthCodeRequestUrl(
            @PathVariable("oauthServerType") OauthServerType oauthServerType,
            @RequestParam(value = "state", required = false) UUID state,
            HttpServletResponse response
    ) {
        log.info(oauthServerType.name());
        String redirectUrl = oauthService.getAuthCodeRequestUrl(oauthServerType, state);
        response.sendRedirect(redirectUrl);
        return ResponseEntity.ok().build();
    }

    /**
     * @apiNote 카카오는 http/https Redirect URI 만 허용하므로, 백엔드가 콜백을 받아 앱 딥링크로 전달
     * @param String code (동의 완료 시)
     * @param String error (취소 또는 실패 시)
     * @param UUID state (로그인을 시작할 때 앱이 보낸 값)
     * @return Void
     */
    @Operation(summary = "카카오 로그인 콜백",
            description = "카카오가 발급한 AuthCode 또는 에러를 모바일 앱 딥링크로 전달합니다.")
    @GetMapping("/redirected/kakao")
    public ResponseEntity<Void> redirectToApp(
            @RequestParam(value = "code", required = false) String code,
            @RequestParam(value = "error", required = false) String error,
            @RequestParam(value = "state", required = false) UUID state
    ) {
        String name = code != null ? "code" : "error";
        String value = code != null ? code : (error != null ? error : "unknown");
        URI location = UriComponentsBuilder.fromUriString(APP_KAKAO_REDIRECT_URI)
                .queryParam(name, "{value}")
                .queryParamIfPresent("state", Optional.ofNullable(state))
                .encode()
                .buildAndExpand(value)
                .toUri();
        return ResponseEntity.status(HttpStatus.FOUND).location(location).build();
    }

    /**
     * @apiNote Login
     * @param OauthServerType oauthServerType
     * @param String code
     * @return LoginResponse
     */
    @Operation(summary = "로그인")
    @GetMapping("/login/{oauthServerType}")
    public ResponseEntity<LoginResponse> login(
            @PathVariable("oauthServerType") OauthServerType oauthServerType,
            @RequestParam("code") String code
    ) {
        LoginDto login = oauthService.login(oauthServerType, code);
        String token = jwtService.createToken(login.id());
        return ResponseEntity.ok().body(new LoginResponse(token, login.isNewUser()));
    }

    /**
     * @apiNote Update Username
     * @param Long memberId (JWT Token)
     * @param String username
     * @return Void
     */
    @Operation(summary = "사용자 닉네임 지정",
            description = "회원가입 시 닉네임을 지정, 마이페이지에서 수정할 수 있도록 합니다.")
    @PatchMapping("/username")
    public ResponseEntity<Void> updateUsername(@Auth Long memberId, @RequestParam String username) {
        oauthService.updateUsername(memberId, username);
        return ResponseEntity.ok().build();
    }

    /**
     * @apiNote Update Username
     * @param Long memberId (JWT Token)
     * @return UserInfo
     */
    @Operation(summary = "마이페이지 조회",
            description = "마이페이지를 조회하여 사용자 정보를 제공합니다.")
    @GetMapping("/mypage")
    public ResponseEntity<UserInfo> userInfo(@Auth Long memberId) {
        return ResponseEntity.ok().body(oauthService.getInfo(memberId));
    }

    /**
     * @apiNote Delete User
     * @param Long memberId (JWT Token)
     * @return Void
    */
    @Operation(summary = "회원 탈퇴",
            description = "사용자를 회원 탈퇴 시킵니다. 사용자의 모든 정보 제거.")
    @DeleteMapping("/user")
    public ResponseEntity<Void> deleteUser(@Auth Long memberId) {
        oauthService.deleteUser(memberId);
        return ResponseEntity.ok().build();
    }
}