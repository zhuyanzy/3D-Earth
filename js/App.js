import { Earth3D } from './Earth3D.js';
import { Globe } from './Globe.js';
import { DataLayer } from './DataLayer.js';
import { UIInteraction } from './UIInteraction.js';
import { CityData } from './data/CityData.js';

/**
 * App 类 - 主控程序
 * 组合所有模块，统一管理动画循环
 * 实现时间轴动态演化功能
 */
export class App {
    constructor() {
        this.earth3D = null;
        this.globe = null;
        this.dataLayer = null;
        this.uiInteraction = null;

        this.isPlaying = false;
        this.currentYear = 1975;
        this.targetYear = 2025;
        this.animationSpeed = 200; // 每年的时间间隔（毫秒）
        this.animationTimer = null;

        this.init();
    }

    /**
     * 初始化应用程序
     */
    init() {
        try {
            // 1. 初始化核心场景
            this.earth3D = new Earth3D();

            // 2. 创建地球
            this.globe = new Globe(100);
            this.globe.addTo(this.earth3D.getScene());

            // 3. 创建数据图层
            this.dataLayer = new DataLayer(100);
            this.dataLayer.loadHistoricalData(CityData);
            this.dataLayer.addTo(this.earth3D.getScene());

            // 4. 初始化交互
            this.uiInteraction = new UIInteraction(
                this.earth3D.getCamera(),
                this.earth3D.getRenderer(),
                this.earth3D.getControls(),
                {
                    onCityClick: (data) => this.onCityClick(data),
                    onCountryClick: (data) => this.onCountryClick(data)
                }
            );
            this.uiInteraction.setInteractableObjects(this.dataLayer.getBarMeshes());

            // 5. 初始化时间轴 UI
            this.initTimelineUI();

            // 6. 移除加载提示
            this.hideLoading();

            // 7. 启动动画循环
            this.animate();

            console.log('3D 地球可视化应用初始化完成');
        } catch (error) {
            console.error('应用初始化失败:', error);
            this.showError('应用初始化失败: ' + error.message);
        }
    }

    /**
     * 显示错误信息
     */
    showError(message) {
        const loading = document.getElementById('loading');
        if (loading) {
            loading.textContent = message;
            loading.style.color = '#ff4444';
        }
    }

    /**
     * 初始化时间轴 UI
     */
    initTimelineUI() {
        const timelineContainer = document.getElementById('timeline-container');
        if (!timelineContainer) return;

        // 年份显示
        const yearDisplay = document.getElementById('year-display');
        if (yearDisplay) {
            yearDisplay.textContent = this.currentYear;
        }

        // 时间滑块
        const timeSlider = document.getElementById('time-slider');
        if (timeSlider) {
            timeSlider.min = 1975;
            timeSlider.max = 2025;
            timeSlider.value = this.currentYear;

            timeSlider.addEventListener('input', (e) => {
                const year = parseInt(e.target.value);
                this.setYear(year);
            });
        }

        // 播放/暂停按钮
        const playBtn = document.getElementById('play-btn');
        if (playBtn) {
            playBtn.addEventListener('click', () => {
                this.togglePlay();
            });
        }

        // 速度控制
        const speedControl = document.getElementById('speed-control');
        if (speedControl) {
            speedControl.addEventListener('change', (e) => {
                this.animationSpeed = parseInt(e.target.value);
            });
        }
    }

    /**
     * 设置当前年份
     * @param {number} year 
     */
    setYear(year) {
        this.currentYear = year;
        this.dataLayer.updateBarsForYear(year);
        this.updateYearDisplay();
    }

    /**
     * 更新年份显示
     */
    updateYearDisplay() {
        const yearDisplay = document.getElementById('year-display');
        if (yearDisplay) {
            yearDisplay.textContent = this.currentYear;
        }

        const timeSlider = document.getElementById('time-slider');
        if (timeSlider) {
            timeSlider.value = this.currentYear;
        }
    }

    /**
     * 切换播放/暂停
     */
    togglePlay() {
        if (this.isPlaying) {
            this.pause();
        } else {
            this.play();
        }
    }

    /**
     * 播放时间轴动画
     */
    play() {
        if (this.currentYear >= this.targetYear) {
            this.currentYear = 1975;
        }

        this.isPlaying = true;
        this.updatePlayButton();

        const step = () => {
            if (!this.isPlaying) return;

            if (this.currentYear < this.targetYear) {
                this.currentYear++;
                this.setYear(this.currentYear);
                this.animationTimer = setTimeout(step, this.animationSpeed);
            } else {
                this.pause();
            }
        };

        step();
    }

    /**
     * 暂停时间轴动画
     */
    pause() {
        this.isPlaying = false;
        if (this.animationTimer) {
            clearTimeout(this.animationTimer);
            this.animationTimer = null;
        }
        this.updatePlayButton();
    }

    /**
     * 更新播放按钮状态
     */
    updatePlayButton() {
        const playBtn = document.getElementById('play-btn');
        if (playBtn) {
            playBtn.textContent = this.isPlaying ? '⏸ 暂停' : '▶ 播放';
            playBtn.classList.toggle('playing', this.isPlaying);
        }
    }

    /**
     * 城市点击事件
     * @param {Object} data 
     */
    onCityClick(data) {
        console.log('点击城市:', data.name);
        // 可以在这里添加更多交互逻辑
    }

    /**
     * 国家点击事件
     * @param {Object} data 
     */
    onCountryClick(data) {
        console.log('点击国家:', data.country);
        // 可以在这里添加更多交互逻辑
    }

    /**
     * 隐藏加载提示
     */
    hideLoading() {
        const loading = document.getElementById('loading');
        if (loading) {
            loading.style.opacity = 0;
            setTimeout(() => {
                loading.style.display = 'none';
            }, 500);
        }
    }

    /**
     * 动画循环
     */
    animate() {
        requestAnimationFrame(() => this.animate());

        // 更新控制器
        this.earth3D.getControls().update();

        // 更新交互
        this.uiInteraction.update();

        // 渲染场景
        this.earth3D.render();
    }

    /**
     * 销毁应用
     */
    dispose() {
        this.pause();
        this.uiInteraction.dispose();
        this.dataLayer.dispose();
        this.earth3D.dispose();
    }
}
