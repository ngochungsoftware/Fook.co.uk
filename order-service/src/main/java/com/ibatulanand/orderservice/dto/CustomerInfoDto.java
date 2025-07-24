package com.ibatulanand.orderservice.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class CustomerInfoDto {
    private String firstName;      // Tên
    private String lastName;       // Họ
    private String phone;          // Số điện thoại
    private String address;        // Địa chỉ
    private String city;           // Tỉnh/Thành phố
    private String notes;          // Ghi chú đơn hàng (tùy chọn)
}