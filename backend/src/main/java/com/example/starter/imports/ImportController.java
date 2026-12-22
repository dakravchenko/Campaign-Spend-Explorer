package com.example.starter.imports;

import java.io.IOException;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/imports")
public class ImportController {
    private final ImportService importService;

    public ImportController(ImportService importService) {
        this.importService = importService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.ACCEPTED)
    public ImportResponse upload(@RequestParam("file") MultipartFile file) throws IOException {
        return importService.upload(file);
    }
}
