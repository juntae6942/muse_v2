package muse_kopis.muse.genre.application;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Stream;
import muse_kopis.muse.genre.domain.GenreType;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

/** 공연 제목별 장르 표 (performance-genres.txt) */
@Component
public class GenreTable {

    private final Map<String, List<GenreType>> genres = new LinkedHashMap<>();

    public GenreTable() {
        try {
            new ClassPathResource("performance-genres.txt").getContentAsString(StandardCharsets.UTF_8).lines()
                    .filter(line -> !line.isBlank() && !line.startsWith("#"))
                    .forEach(line -> {
                        int separator = line.lastIndexOf('=');
                        genres.put(normalize(line.substring(0, separator)),
                                Arrays.stream(line.substring(separator + 1).split(","))
                                        .map(name -> GenreType.valueOf(name.trim()))
                                        .toList());
                    });
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    /** 표에 적힌 순서대로의 작품 제목 */
    public List<String> titles() {
        return List.copyOf(genres.keySet());
    }

    /** 공연 이름에 해당하는 표의 제목. 여러 개면 가장 긴 것 */
    public Optional<String> titleOf(String performanceName) {
        // "서울시뮤지컬단, 크리스마스 캐럴" 처럼 앞에 단체나 행사 이름이 붙기도 한다
        List<String> names = Stream.concat(Stream.of(performanceName), Arrays.stream(performanceName.split(",")))
                .map(GenreTable::normalize)
                .toList();
        return genres.keySet().stream()
                .filter(title -> names.stream().anyMatch(name -> name.startsWith(title)))
                .max(Comparator.comparingInt(String::length));
    }

    public List<GenreType> genresOf(String performanceName) {
        return titleOf(performanceName).map(genres::get).orElse(List.of());
    }

    /** 지역 표기와 띄어쓰기를 뺀 제목. "백설공주 [대전]" 과 "백설공주 [울산]" 은 같은 작품이다 */
    public static String normalize(String name) {
        return name.replaceAll("\\[.*?]", "").replaceAll("\\s", "");
    }
}
