package com.sensor.admin;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.web.filter.CorsFilter;
import org.springframework.web.servlet.config.annotation.EnableWebMvc;
import springfox.documentation.builders.ApiInfoBuilder;
import springfox.documentation.builders.PathSelectors;
import springfox.documentation.builders.RequestHandlerSelectors;
import springfox.documentation.service.ApiInfo;
import springfox.documentation.spi.DocumentationType;
import springfox.documentation.spring.web.plugins.Docket;
import springfox.documentation.swagger2.annotations.EnableSwagger2;
@SpringBootApplication
public class Demo1Application {

    public static void main(String[] args) {

        SpringApplication.run(Demo1Application.class, args);
    }
//
//    /**
//     * 配置CORS跨域
// * 该方法创建一个CorsFilter Bean，用于处理跨域请求
// * @return CorsFilter 返回配置好的跨域过滤器
//     */
//    @Bean
//    public CorsFilter corsFilter() {
//    // 创建CORS配置对象
//        CorsConfiguration config = new CorsConfiguration();
//    // 设置允许发送凭据信息（如cookies）
//        config.setAllowCredentials(true);
//    // 设置允许所有来源的请求
//        config.addAllowedOriginPattern("*");
//    // 设置允许所有请求头
//        config.addAllowedHeader("*");
//    // 设置允许所有HTTP方法（GET, POST, PUT, DELETE等）
//        config.addAllowedMethod("*");
//
//    // 创建基于URL的CORS配置源
//        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
//    // 注册CORS配置，对所有的URL路径（/**）应用该配置
//        source.registerCorsConfiguration("/**", config);
//    // 返回配置好的CORS过滤器
//        return new CorsFilter(source);
//    }
//
//    /**
//     * 配置Swagger API文档
//     */
//    @Bean
//    public Docket api() {
//        return new Docket(DocumentationType.SWAGGER_2)
//                .apiInfo(apiInfo())
//                .select()
//                .apis(RequestHandlerSelectors.basePackage("com.sensor.controller"))
//                .paths(PathSelectors.any())
//                .build();
//    }
//
//    private ApiInfo apiInfo() {
//        return new ApiInfoBuilder()
//                .title("传感器管理系统API文档")
//                .description("传感器产品及解决方案管理接口")
//                .version("1.0.0")
//                .build();
//    }

}
