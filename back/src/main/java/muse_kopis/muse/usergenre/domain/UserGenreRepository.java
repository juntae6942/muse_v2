package muse_kopis.muse.usergenre.domain;

import java.util.Optional;
import muse_kopis.muse.auth.oauth.domain.OauthMember;
import muse_kopis.muse.common.member.NotFoundMemberException;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface UserGenreRepository extends JpaRepository<UserGenre, Long> {

    default UserGenre getUserGenreByOauthMember(OauthMember oauthMember) {
        return findByOauthMember(oauthMember)
                .orElseThrow(() -> new NotFoundMemberException("존재하지 않는 회원입니다."));
    }
    Optional<UserGenre> findByOauthMember(OauthMember oauthMember);

    @Modifying
    @Query("DELETE FROM UserGenre e WHERE e.oauthMember = :oauthMember")
    void deleteAllByOauthMember(@Param("oauthMember") OauthMember oauthMember);
}
