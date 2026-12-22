package muse_kopis.muse.genre.application;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import muse_kopis.muse.genre.domain.Genre;
import muse_kopis.muse.genre.domain.GenreRepository;
import muse_kopis.muse.genre.domain.GenreType;
import muse_kopis.muse.performance.domain.Performance;
import muse_kopis.muse.performance.domain.PerformanceRepository;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** 저장된 공연에 장르 표의 장르를 붙인다. 이미 있는 장르는 다시 넣지 않아 여러 번 실행해도 된다. */
@Slf4j
@Service
@RequiredArgsConstructor
public class GenreClassifier {

    private final GenreTable genreTable;
    private final GenreRepository genreRepository;
    private final PerformanceRepository performanceRepository;

    @EventListener(ApplicationReadyEvent.class)
    @Transactional
    public void classify() {
        Map<Long, Set<GenreType>> saved = genreRepository.findAll().stream()
                .filter(genre -> genre.getGenre() != null && genre.getPerformance() != null)
                .collect(Collectors.groupingBy(genre -> genre.getPerformance().getId(),
                        Collectors.mapping(Genre::getGenre, Collectors.toSet())));
        List<Genre> missing = performanceRepository.findAll().stream()
                .flatMap(performance -> genresOf(performance).stream()
                        .filter(type -> !saved.getOrDefault(performance.getId(), Set.of()).contains(type))
                        .map(type -> new Genre(performance, type)))
                .toList();
        genreRepository.saveAll(missing);
        log.info("공연 장르 분류: {}건 추가", missing.size());
    }

    private List<GenreType> genresOf(Performance performance) {
        List<GenreType> genres = genreTable.genresOf(performance.getPerformanceName());
        // 표에 없어도 관람 연령이 개월 단위면 어린이 공연이다
        if (genres.isEmpty() && performance.getLimitAge() != null && performance.getLimitAge().contains("개월")) {
            return List.of(GenreType.CHILD);
        }
        return genres;
    }
}
