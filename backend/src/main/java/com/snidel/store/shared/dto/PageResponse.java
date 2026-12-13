package com.snidel.store.shared.dto;

import org.springframework.data.domain.Page;

import java.util.List;

public record PageResponse<T>(
        List<T> items,
        PageMeta meta
) {
    public static <T> PageResponse<T> from(Page<T> pageData) {
        return new PageResponse<>(pageData.getContent(), PageMeta.from(pageData));
    }
}
