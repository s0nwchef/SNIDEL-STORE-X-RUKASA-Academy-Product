package com.snidel.store.shared.config;

import org.junit.jupiter.api.Test;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.validation.beanvalidation.LocalValidatorFactoryBean;

import static org.assertj.core.api.Assertions.assertThat;

class SePayPropertiesValidationTest {

    private final ApplicationContextRunner runner = new ApplicationContextRunner()
            .withUserConfiguration(SePayTestConfig.class);

    @Configuration
    @EnableConfigurationProperties(SePayProperties.class)
    static class SePayTestConfig {
        @Bean
        static LocalValidatorFactoryBean validator() {
            return new LocalValidatorFactoryBean();
        }
    }

    @Test
    void startsWhenSecretKeyProvided() {
        runner.withPropertyValues(
                        "app.sepay.merchant-id=merchant",
                        "app.sepay.secret-key=real_secret",
                        "app.sepay.checkout-url=https://pay-sandbox.sepay.vn/v1/checkout/init")
                .run(context -> {
                    assertThat(context).hasNotFailed();
                    SePayProperties props = context.getBean(SePayProperties.class);
                    assertThat(props.secretKey()).isEqualTo("real_secret");
                    assertThat(props.webhookToleranceSeconds()).isEqualTo(300);
                    assertThat(props.checkoutTtlMinutes()).isEqualTo(30);
                });
    }

    @Test
    void failsFastWhenSecretKeyIsBlank() {
        runner.withPropertyValues(
                        "app.sepay.merchant-id=merchant",
                        "app.sepay.secret-key=",
                        "app.sepay.checkout-url=https://pay-sandbox.sepay.vn/v1/checkout/init")
                .run(context -> {
                    assertThat(context).hasFailed();
                    assertThat(fullMessage(context.getStartupFailure()))
                            .contains("secret-key");
                });
    }

    @Test
    void failsFastWhenSecretKeyMissing() {
        runner.withPropertyValues(
                        "app.sepay.merchant-id=merchant",
                        "app.sepay.checkout-url=https://pay-sandbox.sepay.vn/v1/checkout/init")
                .run(context -> assertThat(context).hasFailed());
    }

    private static String fullMessage(Throwable ex) {
        StringBuilder sb = new StringBuilder();
        Throwable current = ex;
        while (current != null) {
            sb.append(current.getMessage()).append(" | ");
            current = current.getCause();
        }
        return sb.toString();
    }
}
