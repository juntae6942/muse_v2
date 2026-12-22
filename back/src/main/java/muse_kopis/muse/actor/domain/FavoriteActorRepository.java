package muse_kopis.muse.actor.domain;

import muse_kopis.muse.auth.oauth.domain.OauthMember;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FavoriteActorRepository extends JpaRepository<FavoriteActor, Long> {

    List<FavoriteActor> findAllByMemberId(Long memberId);

    @Modifying
    @Query("DELETE FROM FavoriteActor fa WHERE fa.userGenre.id IN (SELECT ug.id FROM UserGenre ug WHERE ug.oauthMember = :oauthMember)")
    void deleteAllByOauthMember(@Param("oauthMember") OauthMember oauthMember);
}
