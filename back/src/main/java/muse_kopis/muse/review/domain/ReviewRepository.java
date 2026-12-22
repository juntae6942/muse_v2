package muse_kopis.muse.review.domain;

import java.util.List;
import muse_kopis.muse.auth.oauth.domain.OauthMember;
import muse_kopis.muse.performance.domain.Performance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {

    List<Review> findAllByPerformance(Performance performance);

    @Modifying
    @Query("DELETE FROM Review e WHERE e.oauthMember = :oauthMember")
    void deleteAllByOauthMember(@Param("oauthMember") OauthMember oauthMember);
}
