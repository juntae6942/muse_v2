package muse_kopis.muse.genre.application;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import muse_kopis.muse.genre.domain.GenreType;
import muse_kopis.muse.usergenre.domain.UserGenre;
import org.junit.jupiter.api.Test;

class GenreTableTest {

    private final GenreTable table = new GenreTable();

    @Test
    void 지역과_띄어쓰기와_단체_이름을_무시하고_찾는다() {
        assertThat(table.titleOf("호두까기인형 [서울 (앵콜)]")).contains("호두까기인형");
        assertThat(table.titleOf("서울시뮤지컬단, 크리스마스 캐럴")).contains("크리스마스캐럴");
        assertThat(table.titleOf("실비아, 살다")).contains("실비아,살다");
        assertThat(table.titleOf("해밀턴 내한공연 (Musical HAMILTON) [서울]")).contains("해밀턴");
        assertThat(table.titleOf("어린이 캣츠")).contains("어린이캣츠");
        assertThat(table.genresOf("처음 보는 공연")).isEmpty();
        assertThat(table.titles()).first().isEqualTo("레베카");
    }

    @Test
    void 고른_적_없는_장르는_취향에_넣지_않는다() {
        UserGenre userGenre = new UserGenre(null);
        assertThat(userGenre.favorites()).isEmpty();

        userGenre.incrementGenreWeight(GenreType.ROMANCE);
        assertThat(userGenre.favorites()).containsExactly(GenreType.ROMANCE);

        List.of(GenreType.CRIME, GenreType.CRIME, GenreType.CRIME, GenreType.JAZZ, GenreType.JAZZ, GenreType.ROCK)
                .forEach(userGenre::incrementGenreWeight);
        assertThat(userGenre.favorites()).startsWith(GenreType.CRIME, GenreType.JAZZ).hasSize(3);
    }
}
