package com.snidel.store.shared.util;

public final class Texts {

    private Texts() {
    }

    public static String normalizeBlankToNull(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value.trim();
    }
}
