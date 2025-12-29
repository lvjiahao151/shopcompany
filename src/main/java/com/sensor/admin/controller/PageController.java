package com.sensor.admin.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class PageController {
    private static final String INDEX_PAGE = "index.html";
    private static final String ADMIN_PAGE = "admin.html";
    @GetMapping("/")
    public String index() {
        // 转发不会改变浏览器地址栏，且只需一次请求
        return "forward:/" + INDEX_PAGE;
    }
    //后台管理界面
    @GetMapping("/admin")
    public String admin() {
        return "forward:/"+ADMIN_PAGE;
    }
    @GetMapping("/update_index")
    public String update() {
        return "redirect:/updat_index.html";
    }

}
