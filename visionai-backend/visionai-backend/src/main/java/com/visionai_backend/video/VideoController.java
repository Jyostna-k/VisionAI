
package com.visionai_backend.video;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/videos")
public class VideoController {

    private final VideoGenerationService videoService;

    public VideoController(VideoGenerationService videoService) {
        this.videoService = videoService;
    }

    @PostMapping("/generate")
    public ResponseEntity<VideoResponse> generateVideo(
            @Valid @RequestBody VideoRequest request) {

        VideoResponse response = videoService.generate(request);

        return ResponseEntity
                .status(HttpStatus.ACCEPTED)
                .body(response);
    }
}
