package com.snidel.store.catalog.repository;

import com.snidel.store.catalog.domain.CatalogStatus;
import com.snidel.store.catalog.domain.EditLabel;

import java.math.BigDecimal;

public record ProductListRow(
        Long id,
        String name,
        String slug,
        String categoryName,
        String editionCode,
        EditLabel editLabel,
        BigDecimal basePrice,
        CatalogStatus status
) {
}
