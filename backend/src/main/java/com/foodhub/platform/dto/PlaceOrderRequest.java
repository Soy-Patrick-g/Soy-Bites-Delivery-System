package com.foodhub.platform.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import com.foodhub.platform.model.FulfillmentType;
import java.util.List;

public record PlaceOrderRequest(
        @NotNull Long restaurantId,
        FulfillmentType fulfillmentType,
        String deliveryAddress,
        Double deliveryLatitude,
        Double deliveryLongitude,
        @NotBlank String customerEmail,
        @NotEmpty List<@Valid OrderItemRequest> items
) {
}

