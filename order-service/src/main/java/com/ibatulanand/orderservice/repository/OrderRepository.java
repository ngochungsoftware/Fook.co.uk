package com.ibatulanand.orderservice.repository;

import com.ibatulanand.orderservice.model.Order;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {
    
    // Method cho Controller getOrdersByCustomer
    List<Order> findByCustomerPhone(String customerPhone);
}
