package muse_kopis.muse.search.presentation;

import io.swagger.v3.oas.annotations.Operation;
import java.util.List;
import muse_kopis.muse.auth.Auth;
import muse_kopis.muse.search.application.SearchTermService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/search")
public class SearchTermController {

    private final SearchTermService searchTermService;

    public SearchTermController(SearchTermService searchTermService) {
        this.searchTermService = searchTermService;
    }

    record SearchTermRequest(String term) {}

    @Operation(summary = "연관 검색어", description = "입력한 글자로 시작하는 검색어를 많이 검색된 순서로 5개까지 보여줍니다.")
    @GetMapping("/suggestions")
    public ResponseEntity<List<String>> suggestions(@RequestParam String prefix) {
        return ResponseEntity.ok().body(searchTermService.suggest(prefix));
    }

    @Operation(summary = "검색어 저장", description = "사용자가 검색한 말을 셉니다. 공연 이름에 없는 말은 세지 않습니다.")
    @PostMapping("/terms")
    public ResponseEntity<Void> record(@Auth Long memberId, @RequestBody SearchTermRequest request) {
        searchTermService.record(request.term());
        return ResponseEntity.noContent().build();
    }
}
