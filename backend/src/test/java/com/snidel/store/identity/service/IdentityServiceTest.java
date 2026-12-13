package com.snidel.store.identity.service;

import com.snidel.store.identity.domain.UserRole;
import com.snidel.store.identity.domain.UserStatus;
import com.snidel.store.identity.dto.request.AuthSyncRequest;
import com.snidel.store.identity.dto.request.UpdateProfileRequest;
import com.snidel.store.identity.dto.request.UpsertAddressRequest;
import com.snidel.store.identity.dto.response.AddressResponse;
import com.snidel.store.identity.dto.response.UserProfileResponse;
import com.snidel.store.identity.entity.User;
import com.snidel.store.identity.entity.UserAddress;
import com.snidel.store.identity.repository.UserAddressRepository;
import com.snidel.store.identity.repository.UserRepository;
import com.snidel.store.shared.event.UserSyncedEvent;
import com.snidel.store.shared.exception.AccountLockedException;
import com.snidel.store.shared.exception.ConflictException;
import com.snidel.store.shared.exception.NotFoundException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.oauth2.jwt.Jwt;

import java.time.Instant;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class IdentityServiceTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private UserAddressRepository addressRepository;
    @Mock
    private ApplicationEventPublisher eventPublisher;

    @InjectMocks
    private IdentityService identityService;

    private Jwt buildJwt(String uid, String email, boolean verified, String name) {
        return Jwt.withTokenValue("mock-token")
                .header("alg", "RS256")
                .subject(uid)
                .claim("email", email)
                .claim("email_verified", verified)
                .claim("name", name)
                .issuedAt(Instant.now())
                .expiresAt(Instant.now().plusSeconds(3600))
                .build();
    }

    private User buildUser(Long id, String uid, String email, UserStatus status) {
        User user = User.builder()
                .firebaseUid(uid)
                .email(email)
                .fullName("Pharita")
                .role(UserRole.CUSTOMER)
                .status(status)
                .build();
        user.setId(id);
        return user;
    }

    @Test
    void syncUser_newUserWithVerifiedEmail_createsCustomerAndPublishesMergeEvent() {
        Jwt jwt = buildJwt("uid-1", " Pharita@Example.COM ", true, "Pharita");
        when(userRepository.findByFirebaseUid("uid-1")).thenReturn(Optional.empty());
        when(userRepository.findByEmail("pharita@example.com")).thenReturn(Optional.empty());
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User saved = inv.getArgument(0);
            saved.setId(10L);
            return saved;
        });

        UserProfileResponse response = identityService.syncUser(jwt, new AuthSyncRequest(null, "0909123456"));

        assertThat(response.id()).isEqualTo(10L);
        assertThat(response.email()).isEqualTo("pharita@example.com");
        assertThat(response.role()).isEqualTo(UserRole.CUSTOMER);
        assertThat(response.status()).isEqualTo(UserStatus.ACTIVE);

        ArgumentCaptor<UserSyncedEvent> eventCaptor = ArgumentCaptor.forClass(UserSyncedEvent.class);
        verify(eventPublisher).publishEvent(eventCaptor.capture());
        assertThat(eventCaptor.getValue()).isEqualTo(new UserSyncedEvent(10L, "pharita@example.com", true));
    }

    @Test
    void syncUser_existingUserWithUnverifiedEmail_publishesEventWithVerifiedFalse() {
        User existing = buildUser(11L, "uid-2", "asa@example.com", UserStatus.ACTIVE);
        Jwt jwt = buildJwt("uid-2", "asa@example.com", false, "Asa");
        when(userRepository.findByFirebaseUid("uid-2")).thenReturn(Optional.of(existing));
        when(userRepository.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));

        identityService.syncUser(jwt, null);

        ArgumentCaptor<UserSyncedEvent> eventCaptor = ArgumentCaptor.forClass(UserSyncedEvent.class);
        verify(eventPublisher).publishEvent(eventCaptor.capture());
        assertThat(eventCaptor.getValue().emailVerified()).isFalse();
    }

    @Test
    void syncUser_lockedUser_throws423AndDoesNotPublishEvent() {
        User locked = buildUser(12L, "uid-locked", "locked@example.com", UserStatus.LOCKED);
        Jwt jwt = buildJwt("uid-locked", "locked@example.com", true, "Locked");
        when(userRepository.findByFirebaseUid("uid-locked")).thenReturn(Optional.of(locked));

        assertThatThrownBy(() -> identityService.syncUser(jwt, null))
                .isInstanceOf(AccountLockedException.class);
        verify(eventPublisher, never()).publishEvent(any());
    }

    @Test
    void syncUser_emailBoundToAnotherFirebaseUid_throwsConflict() {
        User other = buildUser(13L, "uid-other", "dup@example.com", UserStatus.ACTIVE);
        Jwt jwt = buildJwt("uid-new", "dup@example.com", true, "New");
        when(userRepository.findByFirebaseUid("uid-new")).thenReturn(Optional.empty());
        when(userRepository.findByEmail("dup@example.com")).thenReturn(Optional.of(other));

        assertThatThrownBy(() -> identityService.syncUser(jwt, null))
                .isInstanceOf(ConflictException.class);
    }

    @Test
    void updateMyProfile_blankPhoneNormalizesToNull() {
        User existing = buildUser(15L, "uid-15", "ruka@example.com", UserStatus.ACTIVE);
        existing.setPhone("0901112222");
        when(userRepository.findByFirebaseUid("uid-15")).thenReturn(Optional.of(existing));
        when(userRepository.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));

        UserProfileResponse response = identityService.updateMyProfile("uid-15", new UpdateProfileRequest("Ruka", "   "));

        assertThat(response.fullName()).isEqualTo("Ruka");
        assertThat(response.phone()).isNull();
    }

    @Test
    void createMyAddress_withDefaultTrue_clearsPreviousDefaultAndAllowsNullDistrict() {
        User user = buildUser(20L, "uid-20", "member@example.com", UserStatus.ACTIVE);
        when(userRepository.findByFirebaseUid("uid-20")).thenReturn(Optional.of(user));
        when(addressRepository.save(any(UserAddress.class))).thenAnswer(inv -> {
            UserAddress saved = inv.getArgument(0);
            saved.setId(99L);
            return saved;
        });

        AddressResponse created = identityService.createMyAddress("uid-20", new UpsertAddressRequest(
                "Nguyễn Sơn", "0912345678", "TP. Hồ Chí Minh", "  ", "Phường Bến Nghé", "12 Nguyễn Huệ", true
        ));

        verify(addressRepository).clearDefaultForUser(20L);
        assertThat(created.id()).isEqualTo(99L);
        assertThat(created.district()).isNull();
        assertThat(created.isDefault()).isTrue();
    }

    @Test
    void updateOrDeleteAddress_ownedByAnotherUser_throwsNotFound() {
        User user = buildUser(21L, "uid-21", "user21@example.com", UserStatus.ACTIVE);
        when(userRepository.findByFirebaseUid("uid-21")).thenReturn(Optional.of(user));
        when(addressRepository.findByIdAndUserId(777L, 21L)).thenReturn(Optional.empty());

        UpsertAddressRequest req = new UpsertAddressRequest(
                "A", "0912345678", "Hà Nội", null, "Tràng Tiền", "1 Lê Thái Tổ", false
        );
        assertThatThrownBy(() -> identityService.updateMyAddress("uid-21", 777L, req))
                .isInstanceOf(NotFoundException.class);
        assertThatThrownBy(() -> identityService.deleteMyAddress("uid-21", 777L))
                .isInstanceOf(NotFoundException.class);
    }
}
