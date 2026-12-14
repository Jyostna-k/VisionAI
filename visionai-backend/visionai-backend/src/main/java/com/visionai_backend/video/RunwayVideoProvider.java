
package com.visionai_backend.video;

import org.springframework.stereotype.Service;

@Service
public class RunwayVideoProvider implements VideoProvider {

    private final VideoProviderConfig config;

    public RunwayVideoProvider(VideoProviderConfig config) {
        this.config = config;
    }

    @Override
    public String getProviderName() {
        return "RUNWAY";
    }

    @Override
    public boolean isAvailable() {
        return config.getRunwayApiKey() != null
                && !config.getRunwayApiKey().isBlank();
    }

    @Override
    public VideoResponse generate(VideoRequest request) {

        if (!isAvailable()) {
            throw new IllegalStateException(
                    "Runway API key is not configured."
            );
        }

        // Actual Runway API integration will be added later.
        throw new UnsupportedOperationException(
                "Runway video generation is not connected yet."
        );
    }
}

