package muse_kopis.muse.performance.domain;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import muse_kopis.muse.common.performance.NotFoundPerformanceException;
import muse_kopis.muse.genre.domain.GenreType;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface PerformanceRepository extends JpaRepository<Performance, Long> {

    default Performance getByPerformanceId(Long performanceId) {
        return findById(performanceId)
                .orElseThrow(() -> new NotFoundPerformanceException("공연을 찾을 수 없습니다."));
    }

    default Performance getByPerformanceNameAndVenue(String performanceName, String venue) {
        return findByPerformanceNameAndVenue(performanceName, venue)
                .orElseThrow(() -> new NotFoundPerformanceException("공연을 찾을 수 없습니다."));
    }
    Optional<Performance> findByKopisId(String kopisId);

    List<Performance> findAllByKopisIdIn(List<String> kopisIds);

    Optional<Performance> findFirstByKopisIdIsNullAndPerformanceNameAndVenueAndStartDate(
            String performanceName, String venue, LocalDate startDate);

    List<Performance> findAllByPerformanceNameContains(String search);
    boolean existsByPerformanceNameContains(String search);
    List<Performance> findByPerformanceName(String performanceName);
    List<Performance> findAllByIdIn(List<Long> performanceIds);
    @Query("SELECT p FROM Performance p WHERE p.state = :state ORDER BY function('RAND')")
    List<Performance> findAllByState(@Param("state") String state);
    Optional<Performance> findByPerformanceNameAndVenue(String performanceName, String venue);
    @Query("SELECT p FROM Performance p WHERE :today BETWEEN p.startDate AND p.endDate ORDER BY p.endDate DESC, p.id")
    List<Performance> findPerformancesByDate(@Param("today") LocalDate today, Pageable pageable);

    List<Performance> findAllByStartDateAfterOrderByStartDateAscIdAsc(LocalDate today, Pageable pageable);

    /** 개막이 가까운 순서. 관람 연령이 개월 단위인 공연은 유아 대상이라 뺀다 */
    @Query("""
            SELECT DISTINCT p FROM Performance p LEFT JOIN FETCH p.castMembers
            WHERE p.startDate > :today
              AND function('datediff', p.endDate, p.startDate) >= :minDays
              AND (p.limitAge IS NULL OR p.limitAge NOT LIKE '%개월%')
              AND NOT EXISTS (SELECT g.id FROM Genre g WHERE g.performance = p AND g.genre IN :excludedGenres)
            ORDER BY p.startDate, p.id
            """)
    List<Performance> findUpcoming(
            @Param("today") LocalDate today,
            @Param("minDays") int minDays,
            @Param("excludedGenres") List<GenreType> excludedGenres);
}
