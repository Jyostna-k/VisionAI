
package com.visionai_backend.video;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;

@Configuration
public class VideoProviderConfig {

    @Value("${visionai.video.huggingface.api-key:}")
    private String huggingFaceApiKey;

    @Value("${visionai.video.runway.api-key:}")
    private String runwayApiKey;

    @Value("${visionai.video.engine.url:http://127.0.0.1:8000}")
    private String engineUrl;

    @Value("${visionai.video.engine.api-key:}")
    private String engineApiKey;

    public String getHuggingFaceApiKey() {
        return huggingFaceApiKey;
    }

    public String getRunwayApiKey() {
        return runwayApiKey;
    }

    public String getEngineUrl() {
        return engineUrl;
    }

    public String getEngineApiKey() {
        return engineApiKey;
    }
}

