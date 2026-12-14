
package com.visionai_backend.video;

import jakarta.validation.constraints.Size;

public class VideoRequest {

    @Size(max = 2000, message = "Prompt must not exceed 2000 characters")
    private String prompt;

    private String provider;

    private String style;

    private String mode = "text";

    private String imageUrl;

    public String getPrompt() {
        return prompt;
    }

    public void setPrompt(String prompt) {
        this.prompt = prompt;
    }

    public String getProvider() {
        return provider;
    }

    public void setProvider(String provider) {
        this.provider = provider;
    }

    public String getStyle() {
        return style;
    }

    public void setStyle(String style) {
        this.style = style;
    }

    public String getMode() {
        return mode;
    }

    public void setMode(String mode) {
        this.mode = mode;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }
}
