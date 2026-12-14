
package com.visionai_backend.video;

import org.springframework.stereotype.Service;

@Service
public class HuggingFaceVideoProvider implements VideoProvider {

    private final VideoProviderConfig config;

    public HuggingFaceVideoProvider(VideoProviderConfig config) {
        this.config = config;
    }

    @Override
    public String getProviderName() {
        return "HUGGING_FACE";
    }

    @Override
    public boolean isAvailable() {
        return config.getHuggingFaceApiKey() != null
                && !config.getHuggingFaceApiKey().isBlank();
    }

    @Override
    public VideoResponse generate(VideoRequest request) {

        if (!isAvailable()) {
            throw new IllegalStateException(
                    "Hugging Face API key is not configured."
            );
        }

        // API integration will be added in the next stage.
        throw new UnsupportedOperationException(
                "Hugging Face video generation is not connected yet."
        );
    }
}
