package muse_kopis.muse.performance.presentation;

import io.swagger.v3.oas.annotations.Operation;

import java.util.List;
import java.util.Set;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import muse_kopis.muse.auth.Auth;
import muse_kopis.muse.performance.application.PerformanceService;
import muse_kopis.muse.performance.domain.dto.PerformanceResponse;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@Slf4j
@RestController
@RequestMapping("/performances")
@RequiredArgsConstructor
public class PerformanceController {

    private final PerformanceService performanceService;

    /**
     * @apiNote Search Performance
     * @param String search
     * @return List<PerformanceResponse>
     */
    @Operation(summary = "검색",
            description = "검색어를 통해 공연을 조회합니다.")
    @GetMapping("/search")
    public ResponseEntity<List<PerformanceResponse>> searchPerformance(@RequestParam(name = "search") String search) {
        return ResponseEntity.ok().body(performanceService.findAllPerformanceBySearch(search));
    }

    /**
     * @apiNote Current Performances
     * @return List<PerformanceResponse>
     */
    @Operation(summary = "공연중", description = "현재 진행중인 공연을 늦게 끝나는 순서로 7편 보여줍니다. page 를 주면 20편씩 이어서 보여줍니다.")
    @GetMapping("/state")
    public ResponseEntity<List<PerformanceResponse>> getPerformances(
            @RequestParam(name = "page", required = false) Integer page) {
        return ResponseEntity.ok().body(performanceService.findAllPerformance(page));
    }

    /**
     * @apiNote Popular Performances
     * @return List<PerformanceResponse>
     */
    @Operation(summary = "인기 작품",
            description = "최근 예매율이 높은 7편의 공연을 보여줍니다. page 를 주면 20편씩 이어서 보여줍니다.")
    @GetMapping("/popular")
    public ResponseEntity<List<PerformanceResponse>> getPerformancePopular(
            @RequestParam(name = "page", required = false) Integer page) {
        return ResponseEntity.ok().body(performanceService.fetchPopularPerformance(page));
    }

    /**
     * @apiNote Upcoming Performances
     * @return List<PerformanceResponse>
     */
    @Operation(summary = "개막 예정 작품",
            description = "한 달 이상 공연하는 작품을 개막이 가까운 순서로 7편 보여줍니다. 어린이 공연은 제외합니다. page 를 주면 추리지 않은 전체를 20편씩 보여줍니다.")
    @GetMapping("/upcoming")
    public ResponseEntity<List<PerformanceResponse>> getUpcomingPerformances(
            @RequestParam(name = "page", required = false) Integer page) {
        return ResponseEntity.ok().body(performanceService.findUpcomingPerformance(page));
    }

    /**
     * @apiNote Performance Detail
     * @param Long performanceId
     * @return PerformanceResponse
     */
    @Operation(summary = "공연 상세",
            description = "특정 공연의 정보를 보여줍니다.")
    @GetMapping("/{performanceId}")
    public ResponseEntity<PerformanceResponse> getPerformance(@PathVariable Long performanceId) {
        return ResponseEntity.ok().body(performanceService.findById(performanceId));
    }

    /**
     * @apiNote Recommend Performances
     * @param Long memberId (JWT Token)
     * @return List<PerformanceResponse>
     */
    @GetMapping("/recommend")
    @Operation(summary = "사용자 맞춤 추천",
            description = "사용자 맞춤 공연을 7편 추천합니다. page 를 주면 20편씩 이어서 보여줍니다.")
    public ResponseEntity<List<PerformanceResponse>> recommendPerformance(
            @Auth Long memberId,
            @RequestParam(name = "page", required = false) Integer page) {
        return ResponseEntity.ok().body(performanceService.recommendPerformance(memberId, page));
    }

    /**
     * @apiNote Random Performances
     * @param Long memberId (JWT Token)
     * @return Set<PerformanceResponse>
     */
    @Operation(summary = "무작위 추천",
            description = "무작위로 공연을 추천합니다.")
    @GetMapping("/random")
    public ResponseEntity<Set<PerformanceResponse>> randomPerformance(@Auth Long memberId) {
        return ResponseEntity.ok().body(performanceService.getRandomPerformance(memberId));
    }

    /**
     * @apiNote Performance Poster
     * @param Long performanceId
     * @return ByteArrayResource
     */
    @Operation(summary = "공연 포스터 조회",
            description = "해당 공연의 포스터 이미지를 바이트배열로 제공합니다.")
    @GetMapping("/poster/{performanceId}")
    public ResponseEntity<ByteArrayResource> getPosterImage(@PathVariable Long performanceId) {
        ByteArrayResource image = performanceService.getPosterImage(performanceId);
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.valueOf("image/gif"));
        return ResponseEntity.ok().headers(headers).body(image);
    }
}
