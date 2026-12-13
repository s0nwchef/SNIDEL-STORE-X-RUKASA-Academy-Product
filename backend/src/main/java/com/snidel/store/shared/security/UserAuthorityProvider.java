package com.snidel.store.shared.security;

import java.util.Optional;

public interface UserAuthorityProvider {

    Optional<UserAuthSnapshot> findByFirebaseUid(String firebaseUid);
}
