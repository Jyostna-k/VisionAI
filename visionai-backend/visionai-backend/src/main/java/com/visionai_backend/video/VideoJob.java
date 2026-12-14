
package com.visionai_backend.video;

import java.time.LocalDateTime;

public class VideoJob {

    private String jobId;
    private String prompt;
    private String provider;
    private String status;
    private String videoUrl;
    private LocalDateTime createdAt;

    public VideoJob() {
        this.createdAt = LocalDateTime.now();
        this.status = "PENDING";
    }

    public String getJobId() {
        return jobId;
    }

    public void setJobId(String jobId) {
        this.jobId = jobId;
    }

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

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getVideoUrl() {
        return videoUrl;
    }

    public void setVideoUrl(String videoUrl) {
        this.videoUrl = videoUrl;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
