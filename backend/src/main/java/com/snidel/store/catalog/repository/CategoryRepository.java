package com.snidel.store.catalog.repository;

import com.snidel.store.catalog.domain.CatalogStatus;
import com.snidel.store.catalog.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CategoryRepository extends JpaRepository<Category, Long> {

    List<Category> findByStatusOrderByDisplayOrderAscIdAsc(CatalogStatus status);

    List<Category> findAllByOrderByDisplayOrderAscIdAsc();

    Optional<Category> findBySlug(String slug);

    boolean existsBySlug(String slug);

    boolean existsBySlugAndIdNot(String slug, Long id);
}
