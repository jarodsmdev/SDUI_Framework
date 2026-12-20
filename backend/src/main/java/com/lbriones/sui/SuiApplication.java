package com.lbriones.sui;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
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
	 * Carga `backend/.env` (relativo al CWD, backend/) como system properties
	 * antes de arrancar Spring, para resolver los placeholders de
	 * application.properties (DB_HOST, DB_PORT, DB_DATABASE, DB_USERNAME,
	 * DB_PASSWORD). Las variables de entorno del sistema tienen prioridad y no
	 * se sobreescriben.
	 */
	private static void loadDotenv() {
		Path env = Path.of(".env");
		if (!Files.isRegularFile(env)) {
			log.warn("No se encontró .env en {} (usando variables de entorno del sistema; ver backend/.envExample)",
					env.toAbsolutePath().getParent());
			return;
		}
		try (Stream<String> lines = Files.lines(env)) {
			int entries = lines.mapToInt(SuiApplication::loadDotenvLine).sum();
			log.info(".env cargado desde {}: {} variable(s)", env.toAbsolutePath(), entries);
		} catch (IOException e) {
			log.error("No se pudo leer {}: {}", env, e.getMessage());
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
