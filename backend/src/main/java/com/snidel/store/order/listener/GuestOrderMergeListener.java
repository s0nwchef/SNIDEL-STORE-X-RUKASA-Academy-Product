package com.snidel.store.order.listener;

import com.snidel.store.shared.event.UserSyncedEvent;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.event.EventListener;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class GuestOrderMergeListener {

    private final JdbcClient jdbcClient;

    @EventListener
    public void onUserSynced(UserSyncedEvent event) {
        if (!event.emailVerified()) {
            return;
        }
        int merged = jdbcClient.sql("""
                UPDATE orders
                SET user_id = :userId
                WHERE user_id IS NULL
                  AND LOWER(TRIM(guest_email)) = :email
                """)
                .param("userId", event.userId())
                .param("email", event.normalizedEmail())
                .update();

        if (merged > 0) {
            log.info("Merged {} guest order(s) into userId={}", merged, event.userId());
        }
    }
}
