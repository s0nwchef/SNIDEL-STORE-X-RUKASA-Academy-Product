package com.snidel.store.identity.dto.response;

import com.snidel.store.identity.entity.UserAddress;

public record AddressResponse(
        Long id,
        String recipientName,
        String phone,
        String province,
        String district,
        String ward,
        String streetLine,
        boolean isDefault
) {
    public static AddressResponse from(UserAddress address) {
        return new AddressResponse(
                address.getId(),
                address.getRecipientName(),
                address.getPhone(),
                address.getProvince(),
                address.getDistrict(),
                address.getWard(),
                address.getStreetLine(),
                address.isDefault()
        );
    }
}
