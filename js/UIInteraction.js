import * as THREE from 'three';

/**
 * UIInteraction 类 - 交互逻辑
 * 封装 Raycaster 鼠标拾取逻辑
 * 管理 Tooltip（提示框）的显示与隐藏
 * 处理点击事件（相机聚焦和国旗弹窗）
 */
export class UIInteraction {
    constructor(camera, renderer, controls, options = {}) {
        this.camera = camera;
        this.renderer = renderer;
        this.controls = controls;
        this.options = {
            tooltipId: 'tooltip',
            chartModalId: 'chart-modal',
            onCityHover: null,
            onCityClick: null,
            onCountryClick: null,
            ...options
        };

        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        this.hoveredObject = null;
        this.interactableObjects = [];

        this.tooltip = document.getElementById(this.options.tooltipId);
        this.chartModal = document.getElementById(this.options.chartModalId);

        this.init();
    }

    /**
     * 初始化交互事件
     */
    init() {
        this.bindMouseMove();
        this.bindClick();
        this.bindModalEvents();
    }

    /**
     * 绑定鼠标移动事件
     */
    bindMouseMove() {
        window.addEventListener('mousemove', (event) => {
            // 归一化鼠标坐标
            this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
            this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

            // 更新 Tooltip 位置
            if (this.hoveredObject && this.tooltip) {
                this.tooltip.style.left = event.clientX + 'px';
                this.tooltip.style.top = event.clientY + 'px';
            }
        });
    }

    /**
     * 绑定点击事件
     */
    bindClick() {
        window.addEventListener('click', (event) => {
            // 如果点击的是弹窗内部，不处理
            if (this.chartModal && this.chartModal.contains(event.target)) {
                return;
            }

            if (this.hoveredObject) {
                const data = this.hoveredObject.userData;

                if (data.isCity) {
                    this.handleCityClick(data, this.hoveredObject.position);
                } else if (data.isCountry) {
                    this.handleCountryClick(data);
                }
            }
        });
    }

    /**
     * 绑定弹窗事件
     */
    bindModalEvents() {
        if (!this.chartModal) return;

        // 关闭按钮
        const closeBtn = this.chartModal.querySelector('.close-btn');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                this.hideChartModal();
            });
        }

        // 点击弹窗外部关闭
        this.chartModal.addEventListener('click', (e) => {
            if (e.target === this.chartModal) {
                this.hideChartModal();
            }
        });
    }

    /**
     * 处理城市点击事件
     * @param {Object} data - 城市数据
     * @param {THREE.Vector3} position - 城市位置
     */
    handleCityClick(data, position) {
        // 停止自动旋转
        this.controls.autoRotate = false;

        // 相机聚焦
        const targetPos = position.clone().normalize().multiplyScalar(140);
        const startPos = this.camera.position.clone();
        const startLookAt = this.controls.target.clone();

        let progress = 0;
        const animateFocus = () => {
            progress += 0.05;
            if (progress >= 1) {
                this.camera.position.copy(targetPos);
                this.controls.target.copy(position);
                this.controls.update();
                // 聚焦完成后显示图表
                this.showChartModal(data);
                return;
            }

            this.camera.position.lerpVectors(startPos, targetPos, progress);
            this.controls.target.lerpVectors(startLookAt, position, progress);
            this.controls.update();
            requestAnimationFrame(animateFocus);
        };
        animateFocus();

        // 回调
        if (this.options.onCityClick) {
            this.options.onCityClick(data);
        }
    }

    /**
     * 处理国家点击事件
     * @param {Object} data - 国家数据
     */
    handleCountryClick(data) {
        // 显示图表弹窗
        this.showChartModal(data);

        // 回调
        if (this.options.onCountryClick) {
            this.options.onCountryClick(data);
        }
    }

    /**
     * 显示图表弹窗
     * @param {Object} data - 国家或城市数据
     */
    showChartModal(data) {
        if (!this.chartModal) return;

        const modalTitle = this.chartModal.querySelector('.modal-title');
        const modalContent = this.chartModal.querySelector('.modal-content');

        if (modalTitle) {
            modalTitle.textContent = `${data.country || data.name} - 人口历史趋势`;
        }

        if (modalContent) {
            modalContent.innerHTML = this.generateChartHTML(data);
        }

        this.chartModal.style.display = 'flex';

        // 如果有历史数据，绘制图表
        if (data.populationHistory || (data.cities && data.cities[0]?.populationHistory)) {
            setTimeout(() => this.drawChart(data), 100);
        }
    }

    /**
     * 隐藏图表弹窗
     */
    hideChartModal() {
        if (this.chartModal) {
            this.chartModal.style.display = 'none';
        }
    }

    /**
     * 生成图表 HTML
     * @param {Object} data - 数据对象
     */
    generateChartHTML(data) {
        return `
            <div class="chart-container">
                <canvas id="population-chart"></canvas>
            </div>
            <div class="chart-info">
                <p>点击柱状图可查看详细信息</p>
            </div>
        `;
    }

    /**
     * 绘制图表
     * @param {Object} data - 数据对象
     */
    drawChart(data) {
        const canvas = document.getElementById('population-chart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const container = canvas.parentElement;
        
        // 设置画布尺寸
        canvas.width = container.clientWidth;
        canvas.height = container.clientHeight || 300;

        const width = canvas.width;
        const height = canvas.height;
        const padding = { top: 40, right: 30, bottom: 60, left: 60 };

        // 获取历史数据
        let historyData = {};
        if (data.populationHistory) {
            historyData = data.populationHistory;
        } else if (data.cities && data.cities.length > 0) {
            // 合并多个城市的数据
            data.cities.forEach(city => {
                if (city.populationHistory) {
                    Object.entries(city.populationHistory).forEach(([year, pop]) => {
                        historyData[year] = (historyData[year] || 0) + pop;
                    });
                }
            });
        }

        const years = Object.keys(historyData).map(Number).sort((a, b) => a - b);
        const populations = years.map(year => historyData[year]);

        if (years.length === 0) return;

        const minPop = Math.min(...populations);
        const maxPop = Math.max(...populations);
        const popRange = maxPop - minPop || 1;

        // 清空画布
        ctx.clearRect(0, 0, width, height);

        // 绘制背景
        ctx.fillStyle = 'rgba(10, 20, 40, 0.8)';
        ctx.fillRect(0, 0, width, height);

        // 绘制网格线
        ctx.strokeStyle = 'rgba(0, 255, 255, 0.2)';
        ctx.lineWidth = 1;

        // Y轴网格
        for (let i = 0; i <= 5; i++) {
            const y = padding.top + (height - padding.top - padding.bottom) * i / 5;
            ctx.beginPath();
            ctx.moveTo(padding.left, y);
            ctx.lineTo(width - padding.right, y);
            ctx.stroke();

            // Y轴标签
            ctx.fillStyle = '#00ffff';
            ctx.font = '12px Arial';
            ctx.textAlign = 'right';
            const labelValue = Math.round(maxPop - popRange * i / 5);
            ctx.fillText(labelValue + '万', padding.left - 10, y + 4);
        }

        // 绘制柱状图
        const chartWidth = width - padding.left - padding.right;
        const chartHeight = height - padding.top - padding.bottom;
        const barWidth = chartWidth / years.length * 0.6;
        const barSpacing = chartWidth / years.length;

        years.forEach((year, index) => {
            const population = historyData[year];
            const barHeight = ((population - minPop) / popRange) * chartHeight * 0.8 + chartHeight * 0.1;
            const x = padding.left + index * barSpacing + (barSpacing - barWidth) / 2;
            const y = height - padding.bottom - barHeight;

            // 渐变填充
            const gradient = ctx.createLinearGradient(0, y, 0, height - padding.bottom);
            gradient.addColorStop(0, '#00ffff');
            gradient.addColorStop(1, '#0088ff');

            ctx.fillStyle = gradient;
            ctx.fillRect(x, y, barWidth, barHeight);

            // 柱子边框
            ctx.strokeStyle = '#00ffff';
            ctx.lineWidth = 1;
            ctx.strokeRect(x, y, barWidth, barHeight);

            // X轴标签
            ctx.fillStyle = '#00ffff';
            ctx.font = '10px Arial';
            ctx.textAlign = 'center';
            ctx.save();
            ctx.translate(x + barWidth / 2, height - padding.bottom + 15);
            ctx.rotate(-Math.PI / 4);
            ctx.fillText(year.toString(), 0, 0);
            ctx.restore();
        });

        // 绘制标题
        ctx.fillStyle = '#00ffff';
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('人口变化趋势 (1975-2025)', width / 2, 25);

        // 绘制坐标轴
        ctx.strokeStyle = '#00ffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(padding.left, padding.top);
        ctx.lineTo(padding.left, height - padding.bottom);
        ctx.lineTo(width - padding.right, height - padding.bottom);
        ctx.stroke();
    }

    /**
     * 更新射线检测
     * @param {Array} objects - 可交互对象数组
     */
    update(objects = this.interactableObjects) {
        this.raycaster.setFromCamera(this.mouse, this.camera);
        const intersects = this.raycaster.intersectObjects(objects);

        if (intersects.length > 0) {
            const object = intersects[0].object;

            if (this.hoveredObject !== object) {
                // 恢复上一个悬停对象
                if (this.hoveredObject) {
                    this.onObjectLeave(this.hoveredObject);
                }

                this.hoveredObject = object;
                this.onObjectEnter(object);
            }
        } else {
            if (this.hoveredObject) {
                this.onObjectLeave(this.hoveredObject);
                this.hoveredObject = null;
            }
        }
    }

    /**
     * 鼠标进入对象
     * @param {THREE.Object3D} object 
     */
    onObjectEnter(object) {
        const data = object.userData;

        // 高亮效果
        if (object.material) {
            object.material.emissiveIntensity = 1.0;
            object.scale.set(1.2, 1.2, 1.2);
        }

        // 显示 Tooltip
        if (this.tooltip && data.isCity) {
            this.tooltip.innerHTML = `
                <h3>${data.name}</h3>
                <p>国家: ${data.country}</p>
                <p>人口: ${data.population} 万</p>
                <p>年份: ${data.currentYear || 2025}</p>
            `;
            this.tooltip.style.display = 'block';
        }

        document.body.style.cursor = 'pointer';

        // 回调
        if (this.options.onCityHover) {
            this.options.onCityHover(data);
        }
    }

    /**
     * 鼠标离开对象
     * @param {THREE.Object3D} object 
     */
    onObjectLeave(object) {
        // 恢复效果
        if (object.material) {
            object.material.emissiveIntensity = 0.4;
            object.scale.set(1, 1, 1);
        }

        // 隐藏 Tooltip
        if (this.tooltip) {
            this.tooltip.style.display = 'none';
        }

        document.body.style.cursor = 'default';
    }

    /**
     * 设置可交互对象
     * @param {Array} objects 
     */
    setInteractableObjects(objects) {
        this.interactableObjects = objects;
    }

    /**
     * 添加可交互对象
     * @param {THREE.Object3D} object 
     */
    addInteractableObject(object) {
        this.interactableObjects.push(object);
    }

    /**
     * 获取当前悬停对象
     */
    getHoveredObject() {
        return this.hoveredObject;
    }

    /**
     * 销毁交互对象
     */
    dispose() {
        this.hideChartModal();
    }
}
