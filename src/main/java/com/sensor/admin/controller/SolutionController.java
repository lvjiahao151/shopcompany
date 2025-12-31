package com.sensor.admin.controller;
import com.sensor.admin.entity.Solution;
import com.sensor.admin.service.SolutionService;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import io.swagger.annotations.ApiParam;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Optional;
@RestController
@RequestMapping("/api/solutions")
@Api(tags = "解决方案管理")
public class SolutionController {


    @Autowired
    private SolutionService solutionService;



    /**
     * 获取所有解决方案列表
     */
    @GetMapping
    @ApiOperation("获取所有解决方案列表")
    public ResponseEntity<List<Solution>> getAllSolutions() {
        List<Solution> solutions = solutionService.getActiveSolutions();
        return ResponseEntity.ok(solutions);
    }

    /**
     * 根据产品ID获取解决方案
     */
    @GetMapping("/by-product/{productId}")
    @ApiOperation("根据产品ID获取解决方案")
    public ResponseEntity<List<Solution>> getSolutionsByProductId(
            @ApiParam(value = "产品ID", required = true)
            @PathVariable Integer productId) {

        List<Solution> solutions = solutionService.getSolutionsByProductId(productId);
        return ResponseEntity.ok(solutions);
    }

    /**
     * 根据ID获取解决方案详情
     */
    @GetMapping("/{id}")
    @ApiOperation("根据ID获取解决方案详情")
    public ResponseEntity<Solution> getSolutionById(
            @ApiParam(value = "解决方案ID", required = true)
            @PathVariable Integer id) {

        Optional<Solution> solution = solutionService.getActiveSolutionById(id);
        return solution.map(ResponseEntity::ok)
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND).build());
    }

    /**
     * 获取解决方案详情并增加查看次数
     */
    @GetMapping("/{id}/detail")
    @ApiOperation("获取解决方案详情（增加查看次数）")
    public ResponseEntity<Solution> getSolutionDetail(
            @ApiParam(value = "解决方案ID", required = true)
            @PathVariable Integer id) {

        Optional<Solution> solution = solutionService.getActiveSolutionById(id);
        if (solution.isPresent()) {
            // 增加查看次数
            solutionService.incrementViews(id);

            // 重新获取更新后的数据
            solution = solutionService.getActiveSolutionById(id);
            return ResponseEntity.ok(solution.get());
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
    }

    /**
     * 搜索解决方案
     */
    @GetMapping("/search")
    @ApiOperation("搜索解决方案")
    public ResponseEntity<List<Solution>> searchSolutions(
            @ApiParam(value = "搜索关键词", required = true)
            @RequestParam String keyword) {

        List<Solution> solutions = solutionService.searchSolutions(keyword);
        return ResponseEntity.ok(solutions);
    }

    /**
     * 获取热门解决方案
     */
    @GetMapping("/hot")
    @ApiOperation("获取热门解决方案（按查看次数排序）")
    public ResponseEntity<List<Solution>> getHotSolutions() {
        List<Solution> solutions = solutionService.getHotSolutions();
        return ResponseEntity.ok(solutions);
    }

    /**
     * 获取解决方案统计
     */
    @GetMapping("/stats/count")
    @ApiOperation("获取解决方案统计数量")
    public ResponseEntity<Long> getSolutionCount() {
        Long count = solutionService.getActiveSolutionCount();
        return ResponseEntity.ok(count);
    }

    /**
     * 后台管理接口：创建解决方案
     */
    @PostMapping
    @ApiOperation("创建新解决方案（后台管理）")
    public ResponseEntity<Solution> createSolution(
            @ApiParam(value = "解决方案信息", required = true)
            @RequestBody Solution solution) {

        Solution createdSolution = solutionService.createSolution(solution);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdSolution);
    }

    /**
     * 后台管理接口：更新解决方案
     */
    @PutMapping("/{id}")
    @ApiOperation("更新解决方案信息（后台管理）")
    public ResponseEntity<Solution> updateSolution(
            @ApiParam(value = "解决方案ID", required = true)
            @PathVariable Integer id,

            @ApiParam(value = "更新后的解决方案信息", required = true)
            @RequestBody Solution solution) {

        Solution updatedSolution = solutionService.updateSolution(id, solution);
        if (updatedSolution == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
        return ResponseEntity.ok(updatedSolution);
    }

    /**
     * 后台管理接口：删除解决方案
     */
    @DeleteMapping("/{id}")
    @ApiOperation("删除解决方案（后台管理）")
    public ResponseEntity<Void> deleteSolution(
            @ApiParam(value = "解决方案ID", required = true)
            @PathVariable Integer id) {

        boolean deleted = solutionService.deleteSolution(id);
        if (!deleted) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
        return ResponseEntity.noContent().build();
    }

    /**
     * 后台管理接口：更新解决方案排序
     */
    @PatchMapping("/{id}/order")
    @ApiOperation("更新解决方案排序（后台管理）")
    public ResponseEntity<Void> updateSolutionOrder(
            @ApiParam(value = "解决方案ID", required = true)
            @PathVariable Integer id,

            @ApiParam(value = "新的排序值", required = true)
            @RequestParam Integer order) {

        solutionService.updateSolutionOrder(id, order);
        return ResponseEntity.ok().build();
    }
}
