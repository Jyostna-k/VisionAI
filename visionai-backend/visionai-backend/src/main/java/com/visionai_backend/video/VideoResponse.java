
package com.visionai_backend.video;

public class VideoResponse {

    private String status;
    private String message;
    private String provider;
    private String jobId;
    private String videoUrl;

    public VideoResponse() {
    }

    public VideoResponse(String status, String message, String provider,
                         String jobId, String videoUrl) {
        this.status = status;
        this.message = message;
        this.provider = provider;
        this.jobId = jobId;
        this.videoUrl = videoUrl;
    }

    public String getStatus() {
        return status;
    }

    public String getMessage() {
        return message;
    }

    public String getProvider() {
        return provider;
    }

    public String getJobId() {
        return jobId;
    }

    public String getVideoUrl() {
        return videoUrl;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public void setProvider(String provider) {
        this.provider = provider;
    }

    public void setJobId(String jobId) {
        this.jobId = jobId;
    }

    public void setVideoUrl(String videoUrl) {
        this.videoUrl = videoUrl;
    }
}
