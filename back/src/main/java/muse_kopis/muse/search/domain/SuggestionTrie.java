package muse_kopis.muse.search.domain;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.locks.ReadWriteLock;
import java.util.concurrent.locks.ReentrantReadWriteLock;

/**
 * 접두사마다 많이 검색된 검색어를 미리 골라 두는 Trie. 추천할 때는 Redis 를 거치지 않는다.
 * <p>
 * 검색 횟수는 늘기만 하므로, 상위 목록에 없던 검색어는 자기 횟수가 늘 때에만 새로 들어올 수 있다.
 * 그래서 바뀐 검색어가 지나는 노드만 고치면 된다.
 */
public class SuggestionTrie {

    private static final class Node {
        private final Map<Character, Node> children = new HashMap<>();
        private final List<String> top = new ArrayList<>();
    }

    private final Node root = new Node();
    private final Map<String, Double> counts = new HashMap<>();
    private final ReadWriteLock lock = new ReentrantReadWriteLock();
    private final int size;
    private final Comparator<String> order = Comparator
            .<String>comparingDouble(term -> counts.get(term)).reversed()
            .thenComparing(Comparator.naturalOrder());

    public SuggestionTrie(int size) {
        this.size = size;
    }

    public void put(String term, double count) {
        lock.writeLock().lock();
        try {
            // 동시에 늘린 횟수가 뒤바뀐 순서로 도착해도 작아지지 않게 한다
            counts.merge(term, count, Math::max);
            Node node = root;
            for (int i = 0; i < term.length(); i++) {
                node = node.children.computeIfAbsent(term.charAt(i), key -> new Node());
                update(node, term); // 검색어를 끝까지 입력한 노드에도 넣는다
            }
        } finally {
            lock.writeLock().unlock();
        }
    }

    public List<String> suggest(String prefix) {
        lock.readLock().lock();
        try {
            Node node = root;
            for (int i = 0; node != null && i < prefix.length(); i++) {
                node = node.children.get(prefix.charAt(i));
            }
            return node == null ? List.of() : List.copyOf(node.top);
        } finally {
            lock.readLock().unlock();
        }
    }

    private void update(Node node, String term) {
        if (!node.top.contains(term)) {
            node.top.add(term);
        }
        node.top.sort(order);
        if (node.top.size() > size) {
            node.top.remove(size);
        }
    }
}
