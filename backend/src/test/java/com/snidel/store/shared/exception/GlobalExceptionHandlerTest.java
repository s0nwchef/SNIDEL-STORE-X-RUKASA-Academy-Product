package com.snidel.store.shared.exception;

import com.snidel.store.shared.config.SecurityConfig;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = GlobalExceptionHandlerTest.TestController.class)
@Import({SecurityConfig.class, GlobalExceptionHandler.class, GlobalExceptionHandlerTest.TestController.class})
@TestPropertySource(properties = {
        "app.cors.allowed-origins=http://localhost:5173",
        "app.firebase.project-id=snidel-store-test",
        "app.firebase.jwk-set-uri=https://example.com/jwks"
})
class GlobalExceptionHandlerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private JwtDecoder jwtDecoder;

    record SamplePayload(@NotBlank(message = "Tên không được để trống.") String name) {
    }

    @RestController
    static class TestController {
        @PostMapping("/api/v1/test/validate")
        String validate(@Valid @RequestBody SamplePayload payload) {
            return payload.name();
        }

        @GetMapping("/api/v1/test/not-found")
        String notFound() {
            throw new NotFoundException("PRODUCT_NOT_FOUND", "Không tìm thấy sản phẩm.");
        }

        @GetMapping("/api/v1/test/conflict")
        String conflict() {
            throw new ConflictException("OUT_OF_STOCK", "Số lượng sản phẩm trong kho không đủ.", "quantity");
        }

        @GetMapping("/api/v1/test/locked")
        String locked() {
            throw new AccountLockedException();
        }

        @GetMapping("/api/v1/test/boom")
        String boom() {
            throw new IllegalStateException("sensitive internal DB details");
        }

        @GetMapping("/api/v1/test/data-integrity")
        String dataIntegrity() {
            throw new org.springframework.dao.DataIntegrityViolationException(
                    "Duplicate entry 'x' for key 'uk_orders_user_idem'");
        }

        @GetMapping("/api/v1/test/requires-param")
        String requiresParam(@org.springframework.web.bind.annotation.RequestParam String q) {
            return q;
        }
    }

    @Test
    void validationError_returns400ProblemDetailWithField() throws Exception {
        mockMvc.perform(post("/api/v1/test/validate").with(jwt())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"))
                .andExpect(jsonPath("$.field").value("name"))
                .andExpect(jsonPath("$.detail").value("Tên không được để trống."));
    }

    @Test
    void notFound_returns404ProblemDetail() throws Exception {
        mockMvc.perform(get("/api/v1/test/not-found").with(jwt()))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.code").value("PRODUCT_NOT_FOUND"))
                .andExpect(jsonPath("$.detail").value("Không tìm thấy sản phẩm."));
    }

    @Test
    void conflict_returns409ProblemDetailWithField() throws Exception {
        mockMvc.perform(get("/api/v1/test/conflict").with(jwt()))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409))
                .andExpect(jsonPath("$.code").value("OUT_OF_STOCK"))
                .andExpect(jsonPath("$.field").value("quantity"));
    }

    @Test
    void locked_returns423ProblemDetail() throws Exception {
        mockMvc.perform(get("/api/v1/test/locked").with(jwt()))
                .andExpect(status().isLocked())
                .andExpect(jsonPath("$.status").value(423))
                .andExpect(jsonPath("$.code").value("ACCOUNT_LOCKED"));
    }

    @Test
    void unhandledException_returns500WithoutLeakingInternalMessage() throws Exception {
        mockMvc.perform(get("/api/v1/test/boom").with(jwt()))
                .andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.status").value(500))
                .andExpect(jsonPath("$.code").value("INTERNAL_ERROR"))
                .andExpect(jsonPath("$.detail").value("Hệ thống đang gặp sự cố. Vui lòng thử lại sau."));
    }

    @Test
    void unknownPath_returns404ProblemDetailNot500() throws Exception {
        mockMvc.perform(get("/api/v1/does-not-exist").with(jwt()))
                .andExpect(status().isNotFound())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.code").value("NOT_FOUND"));
    }

    @Test
    void wrongMethod_returns405ProblemDetailNot500() throws Exception {
        mockMvc.perform(post("/api/v1/test/not-found").with(jwt()))
                .andExpect(status().isMethodNotAllowed())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.status").value(405))
                .andExpect(jsonPath("$.code").value("METHOD_NOT_ALLOWED"));
    }

    @Test
    void missingRequestParam_returns400ProblemDetailNot500() throws Exception {
        mockMvc.perform(get("/api/v1/test/requires-param").with(jwt()))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.code").value("BAD_REQUEST"));
    }

    @Test
    void unsupportedMediaType_returns415ProblemDetailNot500() throws Exception {
        mockMvc.perform(post("/api/v1/test/validate").with(jwt())
                        .contentType(MediaType.TEXT_PLAIN)
                        .content("plain text"))
                .andExpect(status().isUnsupportedMediaType())
                .andExpect(jsonPath("$.status").value(415))
                .andExpect(jsonPath("$.code").value("UNSUPPORTED_MEDIA_TYPE"));
    }

    @Test
    void dataIntegrityViolation_returns409WithoutLeakingSqlDetails() throws Exception {
        mockMvc.perform(get("/api/v1/test/data-integrity").with(jwt()))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409))
                .andExpect(jsonPath("$.code").value("DATA_INTEGRITY_CONFLICT"))
                .andExpect(jsonPath("$.detail").value("Dữ liệu bị trùng hoặc vi phạm ràng buộc. Vui lòng thử lại."));
    }
}
