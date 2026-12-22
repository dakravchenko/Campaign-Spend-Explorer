package com.example.starter.imports;

import java.io.IOException;
import java.io.InputStream;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.List;

import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVParser;
import org.apache.commons.csv.CSVRecord;

public final class CsvParser {

    private static final List<String> HEADER =
            List.of("client", "date", "channel", "campaign", "spend", "impressions");

    public ImportResponse parse(InputStream input) throws IOException {
        long read = 0;
        long invalid = 0;

        try (var csv = CSVParser.parse(input, StandardCharsets.UTF_8, CSVFormat.RFC4180)) {
            var records = csv.iterator();

            if (!records.hasNext() || !HEADER.equals(records.next().toList())) {
                throw new IOException("Expected CSV header " + HEADER);
            }

            while (records.hasNext()) {
                CSVRecord record = records.next();
                read++;

                CsvRecordModel row = parseRow(record);

                if (row == null) {
                    invalid++;
                }
            }
        }

        return new ImportResponse(read, read - invalid, invalid);
    }

    private CsvRecordModel parseRow(CSVRecord record) {
        if (record.size() != HEADER.size()) {
            return null;
        }

        String client = record.get(0).strip();
        String channel = record.get(2).strip();
        String campaign = record.get(3).strip();

        if (client.isEmpty() || channel.isEmpty() || campaign.isEmpty()) {
            return null;
        }

        try {
            LocalDate date = LocalDate.parse(record.get(1));

            long cents = new BigDecimal(record.get(4))
                    .scaleByPowerOfTen(2)
                    .longValueExact();

            long impressions = Long.parseLong(record.get(5));

            if (cents < 0 || impressions < 0) {
                return null;
            }

            return new CsvRecordModel(
                    client, date, channel, campaign, cents, impressions
            );

        } catch (DateTimeParseException | NumberFormatException | ArithmeticException e) {
            return null;
        }
    }
}