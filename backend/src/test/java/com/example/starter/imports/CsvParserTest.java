package com.example.starter.imports;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVParser;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

class CsvParserTest {
    private static final String HEADER = "client,date,channel,campaign,spend,impressions\n";
    private final CsvParser parser = new CsvParser();

    private ImportResponse parse(String text) throws IOException {
        return parser.parse(new ByteArrayInputStream(text.getBytes(StandardCharsets.UTF_8)));
    }

    @Test
    void trimsNamesAndConvertsQuotedUtf8RecordToExactCents() throws IOException {
        String row = " Aster Foods ,2024-02-29, TV ,\" Été, \"\"sale\"\" \",12.32,15";
        assertEquals(new ImportResponse(1, 1, 0), parse(HEADER + row));
        try (var csv = CSVParser.parse(row, CSVFormat.RFC4180)) {
            var expected = new CsvRecordModel("Aster Foods", LocalDate.of(2024, 2, 29),
                    "TV", "Été, \"sale\"", 1232, 15);
            assertEquals(expected, parser.parseRow(csv.iterator().next()));
        }
    }

    @ParameterizedTest
    @ValueSource(strings = {
        "A,2024-01-01,TV,C,1",
        "A,2024-01-01,TV,C,1,1,extra",
        " ,2024-01-01,TV,C,1,1",
        "A,2024-01-01,,C,1,1",
        "A,2024-01-01,TV, ,1,1",
        "A,,TV,C,1,1",
        "A,2023-02-29,TV,C,1,1",
        "A,2024-01-01,TV,C,,1",
        "A,2024-01-01,TV,C,1,",
        "A,2024-01-01,TV,C,-0.01,1",
        "A,2024-01-01,TV,C,NaN,1",
        "A,2024-01-01,TV,C,0.001,1",
        "A,2024-01-01,TV,C,92233720368547758.08,1",
        "A,2024-01-01,TV,C,1,-1",
        "A,2024-01-01,TV,C,1,1.5",
        "A,2024-01-01,TV,C,1,abc",
        "A,2024-01-01,TV,C,1,9223372036854775808"
    })
    void countsInvalidRowAndContinuesWithNextRecord(String invalid) throws IOException {
        String valid = "A,2024-01-01,TV,C,0,0";
        assertEquals(new ImportResponse(2, 1, 1), parse(HEADER + invalid + "\n" + valid));
    }

    @Test
    void countsBothValidOccurrencesOfTheSameBusinessKey() throws IOException {
        assertEquals(new ImportResponse(2, 2, 0), parse(HEADER + """
                A,2024-01-01,TV,C,12.00,10
                A,2024-01-01,TV,C,15.00,20
                """));
    }

    @Test
    void excludesHeaderFromCounters() throws IOException {
        assertEquals(new ImportResponse(0, 0, 0), parse(HEADER));
    }

    @ParameterizedTest
    @ValueSource(strings = {"", "wrong,header", "date,client,channel,campaign,spend,impressions"})
    void rejectsMissingOrIncorrectHeader(String input) {
        assertThrows(IOException.class, () -> parse(input));
    }
}
