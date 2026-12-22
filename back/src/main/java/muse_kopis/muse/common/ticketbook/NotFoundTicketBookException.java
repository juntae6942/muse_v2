package muse_kopis.muse.common.ticketbook;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

@ResponseStatus(HttpStatus.NOT_FOUND)
public class NotFoundTicketBookException extends RuntimeException {

    public NotFoundTicketBookException(String message) {
        super(message);
    }
}
