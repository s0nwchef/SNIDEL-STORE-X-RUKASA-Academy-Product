package com.snidel.store.order.listener;

import com.snidel.store.shared.event.UserSyncedEvent;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.jdbc.core.simple.JdbcClient;

import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class GuestOrderMergeListenerTest {

    @Mock
    private JdbcClient jdbcClient;
    @Mock
    private JdbcClient.StatementSpec statementSpec;

    @InjectMocks
    private GuestOrderMergeListener listener;

    @Test
    void onUserSynced_unverifiedEmail_skipsGuestOrderMerge() {
        listener.onUserSynced(new UserSyncedEvent(10L, "guest@example.com", false));
        verifyNoInteractions(jdbcClient);
    }

    @Test
    void onUserSynced_verifiedEmail_mergesGuestOrders() {
        when(jdbcClient.sql(anyString())).thenReturn(statementSpec);
        when(statementSpec.param("userId", 10L)).thenReturn(statementSpec);
        when(statementSpec.param("email", "guest@example.com")).thenReturn(statementSpec);
        when(statementSpec.update()).thenReturn(2);

        listener.onUserSynced(new UserSyncedEvent(10L, "guest@example.com", true));

        verify(statementSpec).param("userId", 10L);
        verify(statementSpec).param("email", "guest@example.com");
        verify(statementSpec).update();
    }
}
