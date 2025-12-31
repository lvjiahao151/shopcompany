package com.sensor.admin.repository;

import com.sensor.admin.entity.Solution;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface SolutionRepository  extends JpaRepository<Solution, Integer> {

    // 根据产品ID查询解决方案
    List<Solution> findByProductIdAndStatusOrderByOrderAsc(Integer productId, Integer status);

    // 根据产品ID查询（不限制状态，用于后台管理）
    List<Solution> findByProductId(Integer productId);

    // 根据状态查询解决方案
    List<Solution> findByStatus(Integer status);

    // 根据状态和排序查询
    List<Solution> findByStatusOrderByOrderAsc(Integer status);

    // 搜索解决方案
    @Query("SELECT s FROM Solution s WHERE (s.title LIKE %:keyword% OR s.summary LIKE %:keyword%) AND s.status = 1")
    List<Solution> searchSolutions(@Param("keyword") String keyword);

    // 增加查看次数
    @Modifying
    @Query("UPDATE Solution s SET s.views = s.views + 1 WHERE s.id = :id")
    void incrementViews(@Param("id") Integer id);

    // 获取热门解决方案（按查看次数排序）
    @Query("SELECT s FROM Solution s WHERE s.status = 1 ORDER BY s.views DESC, s.order ASC")
    List<Solution> findHotSolutions();

    // 统计解决方案数量
    @Query("SELECT COUNT(s) FROM Solution s WHERE s.status = 1")
    Long countActiveSolutions();
}
