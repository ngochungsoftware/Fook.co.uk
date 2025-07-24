package com.ibatulanand.orderservice.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class OrderRequest {
    private List<OrderLineItemsDto> orderLineItemsDtoList;  // Sản phẩm trong giỏ
    private CustomerInfoDto customerInfo;                   // Thông tin khách hàng
    private BigDecimal totalAmount;                         // Tổng tiền
    private String customerPhone;                          // Số điện thoại khách hàng
}
