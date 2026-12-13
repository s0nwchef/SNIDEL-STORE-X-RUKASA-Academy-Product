package com.snidel.store.identity.api;

public record AddressSnapshot(
        Long id,
        String recipientName,
        String phone,
        String formattedAddress
) {
}
