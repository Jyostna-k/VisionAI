
package com.visionai_backend.video;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class VideoGenerationService {

    private final List<VideoProvider> providers;

    public VideoGenerationService(List<VideoProvider> providers) {
        this.providers = providers;
    }

    public VideoResponse generate(VideoRequest request) {

        String mode = request.getMode();
        if (mode == null || mode.isBlank()) {
            mode = "text";
        }

        if (mode.equalsIgnoreCase("text")
                && (request.getPrompt() == null
                || request.getPrompt().isBlank())) {
            throw new IllegalArgumentException(
                    "A prompt is required for text-to-video."
            );
        }

        if (mode.equalsIgnoreCase("image")
                && (request.getImageUrl() == null
                || request.getImageUrl().isBlank())) {
            throw new IllegalArgumentException(
                    "An image is required for image-to-video."
            );
        }

        if (!mode.equalsIgnoreCase("text")
                && !mode.equalsIgnoreCase("image")) {
            throw new IllegalArgumentException(
                    "Unsupported generation mode: " + mode
            );
        }

        String selectedProvider = request.getProvider();

        if (selectedProvider == null || selectedProvider.isBlank()) {
            selectedProvider = "VISIONAI_ENGINE";
        }

        final String providerName = selectedProvider;

        VideoProvider provider = providers.stream()
                .filter(p -> p.getProviderName()
                        .equalsIgnoreCase(providerName))
                .findFirst()
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Unsupported video provider: " + providerName
                        )
                );

        if (!provider.isAvailable()) {
            throw new IllegalStateException(
                    providerName + " is currently unavailable. Please check the provider configuration."
            );
        }

        return provider.generate(request);
    }
}
