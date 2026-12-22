package muse_kopis.muse.auth.oauth.domain.authcode;

import muse_kopis.muse.auth.oauth.domain.OauthServerType;
import java.util.UUID;

public interface AuthCodeRequestUrlProvider {

    OauthServerType supportServer();
    String provide(UUID state);
} // AuthCode URL 제공