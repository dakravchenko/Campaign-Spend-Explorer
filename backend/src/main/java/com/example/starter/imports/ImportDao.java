
package com.example.starter.imports;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
public class ImportDao {
    private final JdbcClient db;

    public ImportDao(JdbcClient db) {
        this.db = db;
    }

    public void save(String fileName, ImportResponse counts) {
        db.sql("""
                INSERT INTO imports (file_name, status, rows_read, valid_rows, invalid_rows, finished_at)
                VALUES (?, 'COMPLETED', ?, ?, ?, CURRENT_TIMESTAMP)
                """)
                .params(fileName, counts.rowsRead(), counts.validRows(), counts.invalidRows())
                .update();
    }
}