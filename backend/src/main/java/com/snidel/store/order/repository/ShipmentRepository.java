package com.snidel.store.order.repository;

import com.snidel.store.order.domain.ShipmentStatus;
import com.snidel.store.order.entity.Shipment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ShipmentRepository extends JpaRepository<Shipment, Long> {

    List<Shipment> findByOrderIdOrderByCreatedAtAscIdAsc(Long orderId);

    boolean existsByOrderIdAndStatus(Long orderId, ShipmentStatus status);
}
