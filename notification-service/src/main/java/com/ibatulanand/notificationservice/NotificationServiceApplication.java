package com.ibatulanand.notificationservice;

import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.kafka.annotation.KafkaListener;

@SpringBootApplication
@Slf4j
public class NotificationServiceApplication {
    public static void main(String[] args) {
        SpringApplication.run(NotificationServiceApplication.class, args);
    }

    @KafkaListener(topics = "notificationTopic")
    public void handleNotification(OrderPlacedEvent orderPlacedEvent) {
        // ENHANCED: Send detailed notification
        log.info("====== ORDER NOTIFICATION ======");
        log.info("Order Number: {}", orderPlacedEvent.getOrderNumber());
        log.info("Customer: {}", orderPlacedEvent.getCustomerInfo().getFullName());
        log.info("Phone: {}", orderPlacedEvent.getCustomerInfo().getPhone());
        log.info("Address: {}", orderPlacedEvent.getCustomerInfo().getAddress());
        log.info("City: {}", orderPlacedEvent.getCustomerInfo().getCity());
        log.info("Order contains {} items:", orderPlacedEvent.getOrderItems().size());

        for (OrderPlacedEvent.OrderLineItem item : orderPlacedEvent.getOrderItems()) {
            log.info("   - {} x{}", item.getSkuCode(), item.getQuantity());
        }
        log.info("Notification sent successfully for order: {}", orderPlacedEvent.getOrderNumber());
        log.info("=====================================");
    }
}
