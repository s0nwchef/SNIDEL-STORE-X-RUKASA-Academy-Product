package com.snidel.store.shared.config;

import org.junit.jupiter.api.Test;
import org.springframework.aop.interceptor.AsyncUncaughtExceptionHandler;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;

import java.lang.reflect.Method;
import java.util.concurrent.ThreadPoolExecutor;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;

class AsyncConfigTest {

    @Test
    void appTaskExecutor_usesBoundedQueueAndCallerRunsPolicy() {
        AsyncConfig config = new AsyncConfig();
        ThreadPoolTaskExecutor executor = (ThreadPoolTaskExecutor) config.appTaskExecutor();

        assertThat(executor.getCorePoolSize()).isEqualTo(2);
        assertThat(executor.getMaxPoolSize()).isEqualTo(4);
        assertThat(executor.getQueueCapacity()).isEqualTo(50);
        assertThat(executor.getThreadPoolExecutor().getRejectedExecutionHandler())
                .isInstanceOf(ThreadPoolExecutor.CallerRunsPolicy.class);
        executor.shutdown();
    }

    @Test
    void uncaughtAsyncExceptionHandler_handlesWithoutThrowing() throws Exception {
        AsyncConfig config = new AsyncConfig();
        AsyncUncaughtExceptionHandler handler = config.getAsyncUncaughtExceptionHandler();
        Method method = AsyncConfigTest.class.getDeclaredMethod("sampleAsyncMethod");

        assertThat(handler).isNotNull();
        assertThatCode(() -> handler.handleUncaughtException(new IllegalStateException("boom"), method))
                .doesNotThrowAnyException();
    }

    @SuppressWarnings("unused")
    private void sampleAsyncMethod() {
    }
}
