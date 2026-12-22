package muse_kopis.muse.performance.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import muse_kopis.muse.actor.domain.CastMember;
import muse_kopis.muse.genre.domain.GenreType;
import muse_kopis.muse.performance.domain.dto.KOPISPerformanceDetailResponse.Detail;
import org.hibernate.annotations.BatchSize;

@Entity
@Getter
@Builder
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
public class Performance {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(unique = true)
    private String kopisId; // KOPIS 공연 ID (mt20id)
    private String performanceName;
    private LocalDate startDate;
    private LocalDate endDate;
    private String venue; // 공연장
    @BatchSize(size = 200) // 목록을 줄 때 공연마다 따로 조회하지 않도록 함
    @OneToMany(mappedBy = "performance")
    private List<CastMember> castMembers;
    private String limitAge;
    private String price;
    private String poster;
    private String state; // 공연완료(03), 공연중(02), 공연예정(01)
    private String entertainment;
    private String performanceTime;
    private GenreType genreType;

    public static Performance from(Detail performanceDetail) {
        return Performance.builder()
                .kopisId(performanceDetail.mt20id())
                .performanceTime(limit(performanceDetail.performanceTime()))
                .price(limit(performanceDetail.price()))
                .poster(performanceDetail.poster())
                .performanceName(limit(performanceDetail.performanceName()))
                .venue(limit(performanceDetail.venue()))
                .startDate(LocalDate.parse(performanceDetail.startDate(), DateTimeFormatter.ofPattern("yyyy.MM.dd")))
                .endDate(LocalDate.parse(performanceDetail.endDate(), DateTimeFormatter.ofPattern("yyyy.MM.dd")))
                .limitAge(performanceDetail.limitAge())
                .entertainment(limit(performanceDetail.entertainment()))
                .state(performanceDetail.state())
                .build();
    }

    @Override
    public String toString() {
        return castMembers.stream()
                .map(CastMember::toString)
                .collect(Collectors.joining(", "));
    }

    /** 장르(genreType)는 KOPIS 가 주지 않는 값이라 유지한다 */
    public Performance updateFrom(Performance latest) {
        this.kopisId = latest.kopisId;
        this.performanceName = latest.performanceName;
        this.startDate = latest.startDate;
        this.endDate = latest.endDate;
        this.venue = latest.venue;
        this.limitAge = latest.limitAge;
        this.price = latest.price;
        this.poster = latest.poster;
        this.state = latest.state;
        this.entertainment = latest.entertainment;
        this.performanceTime = latest.performanceTime;
        return this;
    }

    // 컬럼 길이(255)를 넘는 안내문은 잘라서 저장한다
    private static String limit(String value) {
        return value == null || value.length() <= 255 ? value : value.substring(0, 254) + "…";
    }

    public void updateState(String state) {
        this.state = state;
    }

    public void updateGenre(GenreType genreType) {
        this.genreType = genreType;
    }
}
