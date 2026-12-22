package muse_kopis.muse.photo.domain;

import java.util.List;
import muse_kopis.muse.auth.oauth.domain.OauthMember;
import muse_kopis.muse.ticketbook.domain.TicketBook;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface PhotoRepository extends JpaRepository<Photo, Long> {

    List<Photo> findAllByTicketBook(TicketBook ticketBook);

    @Query("SELECT p.url FROM Photo p WHERE p.ticketBook.oauthMember = :oauthMember")
    List<String> findUrlsByOauthMember(@Param("oauthMember") OauthMember oauthMember);

    @Modifying
    @Query("DELETE FROM Photo p WHERE p.ticketBook.id IN (SELECT tb.id FROM TicketBook tb WHERE tb.oauthMember = :oauthMember)")
    void deleteAllByOauthMember(@Param("oauthMember") OauthMember oauthMember);
}
