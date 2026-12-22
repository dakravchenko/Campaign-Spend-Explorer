package com.example.starter.imports;

import java.time.LocalDate;

public record CsvRecordModel(
        String client,
        LocalDate date,
        String channel,
        String campaign,
        long spendCents,
        long impressions
) {}