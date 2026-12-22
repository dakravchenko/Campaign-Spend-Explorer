package com.example.starter.imports;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.httpBasic;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.nio.charset.StandardCharsets;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.WebApplicationContext;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.postgresql.PostgreSQLContainer;

@Testcontainers
@Transactional
@SpringBootTest(properties = {"spring.security.user.name=admin", "spring.security.user.password=test-only"})
class ImportControllerIntegrationTest {
    @Container
    static final PostgreSQLContainer postgres = new PostgreSQLContainer("postgres:17-alpine");

    @DynamicPropertySource
    static void database(DynamicPropertyRegistry properties) {
        properties.add("spring.datasource.url", postgres::getJdbcUrl);
        properties.add("spring.datasource.username", postgres::getUsername);
        properties.add("spring.datasource.password", postgres::getPassword);
    }

    private static final String CSV = """
            client,date,channel,campaign,spend,impressions
            Aster Foods,2024-01-01,TV,Launch,1.00,10
            Aster Foods,2024-01-02,TV,Launch,-1.00,12
            Aster Foods,2024-01-01,TV,Launch,2.00,20
            """;

    @Autowired JdbcTemplate db;
    private MockMvc mvc;

    @BeforeEach
    void setUp(WebApplicationContext context) {
        mvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
    }

    private MockMultipartFile file(String name, String content) {
        return new MockMultipartFile("file", name, "text/csv", content.getBytes(StandardCharsets.UTF_8));
    }

    @Test
    void returnsAndPersistsTheSameCounts() throws Exception {
        assertTrue(db.queryForObject(
                "SELECT success FROM flyway_schema_history WHERE version = '1'", Boolean.class));

        mvc.perform(multipart("/api/imports").file(file("sample.csv", CSV))
                        .with(httpBasic("admin", "test-only")))
                .andExpect(status().isAccepted())
                .andExpect(jsonPath("$.rowsRead").value(3))
                .andExpect(jsonPath("$.validRows").value(2))
                .andExpect(jsonPath("$.invalidRows").value(1));

        var row = db.queryForMap("SELECT * FROM imports");
        assertEquals("sample.csv", row.get("file_name"));
        assertEquals("COMPLETED", row.get("status"));
        assertEquals(3L, row.get("rows_read"));
        assertEquals(2L, row.get("valid_rows"));
        assertEquals(1L, row.get("invalid_rows"));
    }

    @Test
    void rejectsAnonymousUpload() throws Exception {
        mvc.perform(multipart("/api/imports").file(file("sample.csv", CSV)))
                .andExpect(status().isUnauthorized());
        assertEquals(0, db.queryForObject("SELECT count(*) FROM imports", Integer.class));
    }

    @ParameterizedTest
    @CsvSource({"empty.csv, ''", "wrong.txt, text", "header.csv, wrong-header"})
    void rejectsInvalidFilesWithoutSaving(String name, String content) throws Exception {
        mvc.perform(multipart("/api/imports").file(file(name, content))
                        .with(httpBasic("admin", "test-only")))
                .andExpect(status().isBadRequest());
        assertEquals(0, db.queryForObject("SELECT count(*) FROM imports", Integer.class));
    }
}
