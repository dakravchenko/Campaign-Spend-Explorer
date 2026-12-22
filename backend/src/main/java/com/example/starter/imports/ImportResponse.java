package com.example.starter.imports;

public record ImportResponse(
    long rowsRead,
    long validRows,
    long invalidRows
) {}