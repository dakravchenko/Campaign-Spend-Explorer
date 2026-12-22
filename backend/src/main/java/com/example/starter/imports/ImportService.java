package com.example.starter.imports;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.util.Locale;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ImportService {
    private final ImportDao importDao;
    private final CsvParser parser = new CsvParser();

    public ImportService(ImportDao importDao) {
        this.importDao = importDao;
    }

    public ImportResponse upload(MultipartFile file) {
        String name = file.getOriginalFilename();
        if (file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "The file is empty.");
        }
        if (name == null || !name.toLowerCase(Locale.ROOT).endsWith(".csv")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choose a CSV file.");
        }
        try {
            ImportResponse result = parser.parse(file.getInputStream());
            importDao.save(name, result);
            return result;
        } catch (IOException | UncheckedIOException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                "Invalid CSV. Check the header and quoting.", e);
        }
    }
}