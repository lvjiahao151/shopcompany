package com.sensor.admin.service;
import com.sensor.admin.entity.Solution;
import com.sensor.admin.repository.SolutionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.Optional;

@Service
public class SolutionService {
    @Autowired
    private SolutionRepository solutionRepository;

    /**
     * 获取所有解决方案
     */
    public List<Solution> getAllSolutions() {
        return solutionRepository.findAll();
    }

    /**
     * 获取启用状态的解决方案
     */
    public List<Solution> getActiveSolutions() {
        return solutionRepository.findByStatusOrderByOrderAsc(1);
    }

    /**
     * 根据产品ID获取解决方案
     */
    public List<Solution> getSolutionsByProductId(Integer productId) {
        return solutionRepository.findByProductIdAndStatusOrderByOrderAsc(productId, 1);
    }

    /**
     * 根据ID获取解决方案
     */
    public Optional<Solution> getSolutionById(Integer id) {
        return solutionRepository.findById(id);
    }

    /**
     * 根据ID获取启用状态的解决方案
     */
    public Optional<Solution> getActiveSolutionById(Integer id) {
        return solutionRepository.findById(id)
                .filter(solution -> solution.getStatus() == 1);
    }

    /**
     * 创建解决方案
     */
    @Transactional
    public Solution createSolution(Solution solution) {
        return solutionRepository.save(solution);
    }

    /**
     * 更新解决方案
     */
    @Transactional
    public Solution updateSolution(Integer id, Solution solution) {
        if (!solutionRepository.existsById(id)) {
            return null;
        }
        solution.setId(id);
        return solutionRepository.save(solution);
    }

    /**
     * 删除解决方案
     */
    @Transactional
    public boolean deleteSolution(Integer id) {
        if (!solutionRepository.existsById(id)) {
            return false;
        }
        solutionRepository.deleteById(id);
        return true;
    }

    /**
     * 增加查看次数
     */
    @Transactional
    public void incrementViews(Integer id) {
        solutionRepository.incrementViews(id);
    }

    /**
     * 搜索解决方案
     */
    public List<Solution> searchSolutions(String keyword) {
        return solutionRepository.searchSolutions(keyword);
    }

    /**
     * 获取热门解决方案
     */
    public List<Solution> getHotSolutions() {
        return solutionRepository.findHotSolutions();
    }

    /**
     * 统计解决方案数量
     */
    public Long getActiveSolutionCount() {
        return solutionRepository.countActiveSolutions();
    }

    /**
     * 更新解决方案排序
     */
    @Transactional
    public void updateSolutionOrder(Integer id, Integer order) {
        Optional<Solution> solutionOpt = solutionRepository.findById(id);
        if (solutionOpt.isPresent()) {
            Solution solution = solutionOpt.get();
            solution.setOrder(order);
            solutionRepository.save(solution);
        }
    }

}
