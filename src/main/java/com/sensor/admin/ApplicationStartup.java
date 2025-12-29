package com.sensor.admin;

import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.ApplicationListener;
import org.springframework.stereotype.Component;

@Component
public class ApplicationStartup implements ApplicationListener<ApplicationReadyEvent> {

    @Override
    public void onApplicationEvent(ApplicationReadyEvent event) {
        System.out.println("\n" + "=".repeat(50));
        System.out.println("🚀 传感器管理系统启动成功！");
        System.out.println("=".repeat(50));
        System.out.println("📝 访问地址: http://localhost:8080");
        System.out.println("📝 API文档:");
        System.out.println("  ✅ GET  /api/products           - 获取所有产品");
        System.out.println("  ✅ GET  /api/products/{id}      - 获取单个产品");
        System.out.println("  ✅ POST /api/products           - 创建产品");
        System.out.println("  ✅ PUT  /api/products/{id}      - 更新产品");
        System.out.println("  ✅ DELETE /api/products/{id}    - 删除产品");
        System.out.println("  ✅ POST /api/upload             - 文件上传");
        System.out.println("  ✅ GET  /api/health             - 健康检查");
        System.out.println("  ✅ GET  /api/system/info        - 系统信息");
        System.out.println("📁 上传目录: ./uploads/");
        System.out.println("📊 日志文件: ./logs/app.log");
        System.out.println("=".repeat(50) + "\n");

    }
}