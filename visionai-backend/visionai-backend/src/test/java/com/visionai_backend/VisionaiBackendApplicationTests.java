package com.visionai_backend;

import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.web.bind.annotation.RequestMethod;
import org.springframework.web.servlet.mvc.method.annotation.RequestMappingHandlerMapping;

@SpringBootTest
class VisionaiBackendApplicationTests {

	@Autowired
	private RequestMappingHandlerMapping requestMappingHandlerMapping;

	@Test
	void contextLoads() {
	}

	@Test
	void helloEndpointIsRegistered() {
		boolean endpointRegistered = requestMappingHandlerMapping.getHandlerMethods()
				.keySet()
				.stream()
				.anyMatch(mapping -> mapping.getPatternValues().contains("/api/hello")
						&& mapping.getMethodsCondition().getMethods().contains(RequestMethod.GET));

		assertTrue(endpointRegistered, "Expected GET /api/hello to be registered");
	}

}
