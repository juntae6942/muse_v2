package muse_kopis.muse.auth.oauth.application;

import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import muse_kopis.muse.actor.domain.FavoriteActorRepository;
import muse_kopis.muse.auth.oauth.domain.OauthMember;
import muse_kopis.muse.auth.oauth.domain.OauthMemberRepository;
import muse_kopis.muse.auth.oauth.domain.OauthServerType;
import muse_kopis.muse.auth.oauth.domain.TierImageURL;
import muse_kopis.muse.auth.oauth.domain.UserTier;
import muse_kopis.muse.auth.oauth.domain.authcode.AuthCodeRequestUrlProviderComposite;
import muse_kopis.muse.auth.oauth.domain.client.OauthMemberClientComposite;
import muse_kopis.muse.auth.oauth.domain.dto.LoginDto;
import muse_kopis.muse.auth.oauth.domain.dto.UserInfo;
import muse_kopis.muse.heart.domain.HeartRepository;
import muse_kopis.muse.usergenre.domain.UserGenreRepository;
import muse_kopis.muse.ticketbook.domain.TicketBookRepository;
import muse_kopis.muse.photo.application.PhotosDeletedEvent;
import muse_kopis.muse.photo.domain.PhotoRepository;
import muse_kopis.muse.review.domain.ReviewRepository;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class OauthService {

    private final TierImageURL tierImageURL;
    private final AuthCodeRequestUrlProviderComposite authCodeRequestUrlProviderComposite;
    private final OauthMemberClientComposite oauthMemberClientComposite;
    private final OauthMemberRepository oauthMemberRepository;
    private final HeartRepository heartRepository;
    private final TicketBookRepository ticketBookRepository;
    private final PhotoRepository photoRepository;
    private final ReviewRepository reviewRepository;
    private final UserGenreRepository userGenreRepository;
    private final FavoriteActorRepository favoriteActorRepository;
    private final ApplicationEventPublisher eventPublisher;

    public String getAuthCodeRequestUrl(OauthServerType oauthServerType, UUID state) {
        return authCodeRequestUrlProviderComposite.provide(oauthServerType, state);
    }

    public LoginDto login(OauthServerType oauthServerType, String authCode) {
        OauthMember oauthMember = oauthMemberClientComposite.fetch(oauthServerType, authCode);
        OauthMember saved = oauthMemberRepository.findByOauthId(oauthMember.oauthId())
                .orElseGet(() -> {
                        oauthMember.updateUserTier(UserTier.NEWBIE, tierImageURL.getNewbie());
                        OauthMember save = oauthMemberRepository.save(oauthMember);
                        eventPublisher.publishEvent(save);
                        return save;
                    }
                );
        return new LoginDto(saved.id(), saved.isNewUser());
    }

    public String updateUsername(Long memberId, String newUsername) {
        OauthMember oauthMember = oauthMemberRepository.getByOauthMemberId(memberId);
        oauthMember.updateUsername(newUsername);
        oauthMemberRepository.save(oauthMember);
        return newUsername;
    }

    public UserInfo getInfo(Long memberId) {
        OauthMember oauthMember = oauthMemberRepository.getByOauthMemberId(memberId);
        return new UserInfo(oauthMember.username(), oauthMember.userTier(), oauthMember.tierImageUrl());
    }

    public void updateUserState(Long memberId) {
        OauthMember oauthMember = oauthMemberRepository.getByOauthMemberId(memberId);
        oauthMember.updateOldUser(false);
        oauthMemberRepository.save(oauthMember);
    }

    /**
     * 회원과 회원이 남긴 데이터를 모두 지운다. 벌크 삭제는 cascade 를 타지 않으므로 외래 키를 가진 쪽부터 지운다.
     * 사진 파일은 DB 삭제가 확정된 뒤 PhotoCleaner 가 지운다
     */
    @Transactional
    public void deleteUser(Long memberId) {
        OauthMember oauthMember = oauthMemberRepository.getByOauthMemberId(memberId);
        List<String> photoUrls = photoRepository.findUrlsByOauthMember(oauthMember);
        photoRepository.deleteAllByOauthMember(oauthMember);
        ticketBookRepository.deleteAllByOauthMember(oauthMember);
        reviewRepository.deleteAllByOauthMember(oauthMember);
        heartRepository.deleteAllByOauthMember(oauthMember);
        favoriteActorRepository.deleteAllByOauthMember(oauthMember);
        userGenreRepository.deleteAllByOauthMember(oauthMember);
        oauthMemberRepository.delete(oauthMember);
        eventPublisher.publishEvent(new PhotosDeletedEvent(photoUrls));
    }
}
