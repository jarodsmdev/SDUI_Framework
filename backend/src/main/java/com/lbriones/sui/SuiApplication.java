package com.lbriones.sui;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.stream.Stream;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class SuiApplication {

	private static final Logger log = LoggerFactory.getLogger(SuiApplication.class);

	public static void main(String[] args) {
		loadDotenv();
		SpringApplication.run(SuiApplication.class, args);
	}

	/**
	 * Carga `.env` como system properties antes de arrancar Spring, para resolver
	 * los placeholders de application.properties (DB_HOST, DB_PORT, DB_DATABASE,
	 * DB_USERNAME, DB_PASSWORD). Se leen todos los candidatos (backend/.env y
	 * .env en la raíz del repo); en claves repetidas gana el primero. Las
	 * variables de entorno del sistema tienen prioridad y no se sobreescriben.
	 */
	private static void loadDotenv() {
		int files = 0;
		int entries = 0;
		for (Path candidate : List.of(Path.of(".env"), Path.of("..", ".env"))) {
			if (!Files.isRegularFile(candidate)) {
				continue;
			}
			try (Stream<String> lines = Files.lines(candidate)) {
				files++;
				entries += lines.mapToInt(SuiApplication::loadDotenvLine).sum();
			} catch (IOException e) {
				log.error("No se pudo leer {}: {}", candidate, e.getMessage());
			}
		}
		if (files > 0) {
			log.info(".env cargado: {} archivo(s), {} variable(s)", files, entries);
		} else {
			log.warn("No se encontró .env (usando variables de entorno del sistema; ver .envExample)");
		}
	}

	private static int loadDotenvLine(String raw) {
		String line = raw.trim();
		if (line.isEmpty() || line.startsWith("#")) {
			return 0;
		}
		if (line.startsWith("export ")) {
			line = line.substring(7).trim();
		}
		int eq = line.indexOf('=');
		if (eq <= 0) {
			return 0;
		}
		String key = line.substring(0, eq).trim();
		String value = line.substring(eq + 1).trim();
		if (value.length() >= 2) {
			char first = value.charAt(0);
			char last = value.charAt(value.length() - 1);
			if ((first == '"' && last == '"') || (first == '\'' && last == '\'')) {
				value = value.substring(1, value.length() - 1);
			}
		}
		if (System.getenv(key) == null && System.getProperty(key) == null) {
			System.setProperty(key, value);
			return 1;
		}
		return 0;
	}

}
