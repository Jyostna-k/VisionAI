
package com.visionai_backend.video;

public interface VideoProvider {

    String getProviderName();

    boolean isAvailable();

    VideoResponse generate(VideoRequest request);

}
