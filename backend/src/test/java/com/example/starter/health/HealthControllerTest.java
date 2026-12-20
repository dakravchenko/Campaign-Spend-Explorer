package com.example.starter.health;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;

class HealthControllerTest {

    @Test
    void returnsApiHealthStatus() {
        var response = new HealthController().health();

        assertEquals("UP", response.get("status"));
        assertEquals("backend", response.get("service"));
    }
}
