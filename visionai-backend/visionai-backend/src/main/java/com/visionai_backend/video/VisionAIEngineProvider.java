package com.visionai_backend.video;

import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.LinkedHashMap;
import java.util.Map;

@Service
public class VisionAIEngineProvider implements VideoProvider {

    private final RestClient restClient;
    private final HttpClient httpClient;
    private final ObjectMapper objectMapper;
    private final String engineUrl;
    private final String engineApiKey;

    public VisionAIEngineProvider(
            VideoProviderConfig config,
            ObjectMapper objectMapper) {

        this.engineUrl = config.getEngineUrl();
        this.engineApiKey = config.getEngineApiKey();
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newHttpClient();

        this.restClient = RestClient.builder()
                .baseUrl(this.engineUrl)
                .build();
    }

    @Override
    public String getProviderName() {
        return "VISIONAI_ENGINE";
    }

    @Override
    public boolean isAvailable() {
        try {
            var request = HttpRequest.newBuilder()
                    .uri(URI.create(engineUrl + "/health"))
                    .header("ngrok-skip-browser-warning", "true")
                    .GET()
                    .build();

            var response = httpClient.send(
                    request,
                    HttpResponse.BodyHandlers.ofString()
            );

            return response.statusCode() == 200;
        } catch (Exception e) {
            return false;
        }
    }

    @Override
    public VideoResponse generate(VideoRequest request) {
        try {
            Map<String, Object> engineRequest = new LinkedHashMap<>();
            engineRequest.put("mode", request.getMode());
            engineRequest.put("prompt", request.getPrompt());
            engineRequest.put("style", request.getStyle());

            String json = objectMapper.writeValueAsString(engineRequest);

            HttpRequest httpRequest = HttpRequest.newBuilder()
                    .uri(URI.create(engineUrl + "/generate"))
                    .header("Content-Type", MediaType.APPLICATION_JSON_VALUE)
                    .header("Accept", MediaType.APPLICATION_JSON_VALUE)
                    .header("ngrok-skip-browser-warning", "true")
                    .header("X-API-Key", engineApiKey)
                    .POST(HttpRequest.BodyPublishers.ofString(json))
                    .build();

            HttpResponse<String> httpResponse = httpClient.send(
                    httpRequest,
                    HttpResponse.BodyHandlers.ofString()
            );

            if (httpResponse.statusCode() < 200
                    || httpResponse.statusCode() >= 300) {
                throw new IllegalStateException(
                        "VisionAI engine returned HTTP "
                                + httpResponse.statusCode()
                                + ": "
                                + httpResponse.body()
                );
            }

            JsonNode node = objectMapper.readTree(httpResponse.body());

            return new VideoResponse(
                    text(node, "status"),
                    text(node, "message"),
                    text(node, "provider"),
                    text(node, "jobId"),
                    text(node, "videoUrl")
            );

        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException(
                    "VisionAI engine request was interrupted.", e
            );
        } catch (Exception e) {
            throw new IllegalStateException(
                    "Unable to connect to the VisionAI engine: "
                            + e.getMessage(), e
            );
        }
    }

    private String text(JsonNode node, String field) {
        JsonNode value = node.get(field);
        return value == null || value.isNull() ? null : value.asText();
    }
}
