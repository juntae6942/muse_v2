package muse_kopis.muse.search.domain;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class SuggestionTrieTest {

    private final SuggestionTrie trie = new SuggestionTrie(2);

    @Test
    @DisplayName("접두사로 많이 검색된 순서대로 주고, 끝까지 입력한 검색어도 포함한다")
    void suggest() {
        trie.put("레베카", 3);
        trie.put("레미제라블", 5);
        trie.put("렌트", 1);

        assertThat(trie.suggest("레")).containsExactly("레미제라블", "레베카");
        assertThat(trie.suggest("레베카")).containsExactly("레베카");
        assertThat(trie.suggest("시")).isEmpty();
    }

    @Test
    @DisplayName("검색 횟수가 늘면 상위 목록에 새로 들어오고, 늦게 도착한 작은 횟수는 무시한다")
    void update() {
        trie.put("레베카", 3);
        trie.put("레미제라블", 5);
        trie.put("레드북", 1);
        trie.put("레드북", 6);
        trie.put("레드북", 2);

        assertThat(trie.suggest("레")).containsExactly("레드북", "레미제라블");
    }
}
