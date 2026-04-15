import * as THREE from 'three';

/**
 * DataLayer 类 - 数据图层
 * 负责加载和处理城市人口数据
 * 封装 latLonToVector3 转换逻辑
 * 负责生成柱状图网格，并管理所有柱体的 Group
 */
export class DataLayer {
    constructor(earthRadius = 100, options = {}) {
        this.earthRadius = earthRadius;
        this.options = {
            barHeightScale: 0.015,
            minBarHeight: 0.5,
            barRadius: 0.8,
            colors: {
                lowPop: 0x00ffff,   // 青色 < 2000
                midPop: 0xffaa00,   // 橙色 2000-3000
                highPop: 0xff0000,  // 红色 > 3000
            },
            ...options
        };

        this.barsGroup = new THREE.Group();
        this.barMeshes = [];
        this.cityData = [];
        this.currentYear = 2025;
    }

    /**
     * 将经纬度转换为 Three.js 3D 坐标
     * @param {number} lat - 纬度 (-90 ~ 90)
     * @param {number} lon - 经度 (-180 ~ 180)
     * @param {number} radius - 球体半径
     * @returns {THREE.Vector3}
     */
    latLonToVector3(lat, lon, radius) {
        const phi = (90 - lat) * (Math.PI / 180);
        const theta = (lon + 180) * (Math.PI / 180);

        const x = -(radius * Math.sin(phi) * Math.cos(theta));
        const z = (radius * Math.sin(phi) * Math.sin(theta));
        const y = (radius * Math.cos(phi));

        return new THREE.Vector3(x, y, z);
    }

    /**
     * 根据人口数量获取颜色
     * @param {number} population - 人口数量（万人）
     * @returns {number} - 颜色值
     */
    getColorByPopulation(population) {
        if (population < 2000) return this.options.colors.lowPop;
        if (population < 3000) return this.options.colors.midPop;
        return this.options.colors.highPop;
    }

    /**
     * 加载城市数据
     * @param {Array} data - 城市数据数组
     */
    loadData(data) {
        this.cityData = data;
        this.generateBars();
    }

    /**
     * 加载带历史数据的城市数据
     * @param {Array} data - 包含历史人口数据的城市数组
     */
    loadHistoricalData(data) {
        this.cityData = data;
        // 默认显示最新年份的数据
        this.generateBarsForYear(2025);
    }

    /**
     * 为指定年份生成柱状图
     * @param {number} year - 年份
     */
    generateBarsForYear(year) {
        this.currentYear = year;
        this.clearBars();

        this.cityData.forEach(city => {
            // 确保获取有效的人口数据
            let population = city.population;
            if (city.populationHistory && city.populationHistory[year] !== undefined) {
                population = city.populationHistory[year];
            }
            this.createBar(city, population);
        });
    }

    /**
     * 生成柱状图（兼容旧数据格式）
     */
    generateBars() {
        this.clearBars();

        this.cityData.forEach(city => {
            this.createBar(city, city.population);
        });
    }

    /**
     * 创建单个柱状图（带国旗）
     * @param {Object} city - 城市数据
     * @param {number} population - 人口数量
     */
    createBar(city, population) {
        const pos = this.latLonToVector3(city.lat, city.lon, this.earthRadius);
        const height = Math.max(this.options.minBarHeight, population * this.options.barHeightScale);
        const colorHex = this.getColorByPopulation(population);

        // 创建组来包含柱状图和国旗
        const cityGroup = new THREE.Group();
        cityGroup.position.copy(pos);
        cityGroup.lookAt(new THREE.Vector3(0, 0, 0));

        // 创建圆柱几何体（柱状图）
        const geometry = new THREE.CylinderGeometry(
            this.options.barRadius, 
            this.options.barRadius, 
            height, 
            16
        );
        geometry.translate(0, height / 2, 0);

        const material = new THREE.MeshPhongMaterial({
            color: colorHex,
            emissive: colorHex,
            emissiveIntensity: 0.4,
            shininess: 100,
            transparent: true,
            opacity: 0.8
        });

        const bar = new THREE.Mesh(geometry, material);
        bar.rotateX(Math.PI / 2);
        bar.position.z = 0;

        // 创建国旗标记
        const flagSprite = this.createFlagSprite(city.countryCode, population);
        flagSprite.position.z = height + 3; // 放在柱状图顶部
        flagSprite.scale.set(8, 6, 1);

        // 存储城市数据到 bar
        bar.userData = {
            isCity: true,
            name: city.city,
            country: city.country,
            countryCode: city.countryCode || '',
            population: population,
            lat: city.lat,
            lon: city.lon,
            originalColor: colorHex,
            populationHistory: city.populationHistory || null,
            cityGroup: cityGroup,
            flagSprite: flagSprite
        };

        // 存储相同数据到 flagSprite 以便交互
        flagSprite.userData = bar.userData;

        cityGroup.add(bar);
        cityGroup.add(flagSprite);

        this.barsGroup.add(cityGroup);
        this.barMeshes.push(bar);
        this.barMeshes.push(flagSprite); // 国旗也可以被交互
    }

    /**
     * 创建国旗精灵
     * @param {string} countryCode - 国家代码
     * @param {number} population - 人口数量
     * @returns {THREE.Sprite}
     */
    createFlagSprite(countryCode, population) {
        const canvas = document.createElement('canvas');
        canvas.width = 64;
        canvas.height = 48;
        const ctx = canvas.getContext('2d');

        // 绘制圆形背景
        ctx.beginPath();
        ctx.arc(32, 24, 22, 0, Math.PI * 2);
        ctx.fillStyle = this.getFlagColor(countryCode);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();

        // 绘制国家代码
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(countryCode || 'UN', 32, 24);

        // 绘制人口指示环
        const ringColor = this.getColorByPopulation(population);
        const r = (ringColor >> 16) & 255;
        const g = (ringColor >> 8) & 255;
        const b = ringColor & 255;
        
        ctx.beginPath();
        ctx.arc(32, 24, 26, 0, Math.PI * 2);
        ctx.strokeStyle = `rgb(${r}, ${g}, ${b})`;
        ctx.lineWidth = 3;
        ctx.stroke();

        const texture = new THREE.CanvasTexture(canvas);
        const spriteMaterial = new THREE.SpriteMaterial({ 
            map: texture,
            transparent: true
        });
        const sprite = new THREE.Sprite(spriteMaterial);

        return sprite;
    }

    /**
     * 获取国旗颜色
     * @param {string} countryCode 
     * @returns {string}
     */
    getFlagColor(countryCode) {
        const colors = {
            'CN': '#de2910', // 中国红
            'US': '#3c3b6e', // 美国蓝
            'JP': '#bc002d', // 日本红
            'IN': '#ff9932', // 印度橙
            'BR': '#009739', // 巴西绿
            'RU': '#ffffff', // 俄罗斯白
            'GB': '#012169', // 英国蓝
            'FR': '#0055a4', // 法国蓝
            'DE': '#000000', // 德国黑
            'KR': '#0047a0', // 韩国蓝
            'ID': '#ff0000', // 印尼红
            'MX': '#006847', // 墨西哥绿
            'EG': '#ce1126', // 埃及红
            'TR': '#e30a17', // 土耳其红
            'IR': '#239f40', // 伊朗绿
            'NG': '#008751', // 尼日利亚绿
            'PK': '#01411c', // 巴基斯坦绿
            'BD': '#006a4e', // 孟加拉绿
            'PH': '#0038a8', // 菲律宾蓝
            'VN': '#da020e', // 越南红
            'ET': '#009639', // 埃塞俄比亚绿
            'CD': '#007fff', // 刚果蓝
            'AR': '#74acdf', // 阿根廷蓝
            'ZA': '#007a4d', // 南非绿
            'CO': '#fce300', // 哥伦比亚黄
            'UA': '#005bbb', // 乌克兰蓝
            'PL': '#dc143c', // 波兰红
            'CA': '#ff0000', // 加拿大红
            'AU': '#00008b', // 澳大利亚蓝
            'ES': '#aa151b', // 西班牙红
            'IT': '#009246', // 意大利绿
        };
        return colors[countryCode] || '#666666';
    }

    /**
     * 更新柱状图高度（用于动画过渡）
     * @param {number} year - 目标年份
     */
    updateBarsForYear(year) {
        // 只处理 Mesh 类型的柱状图（排除 Sprite 国旗）
        const barMeshes = this.barMeshes.filter(obj => obj.type === 'Mesh');
        
        barMeshes.forEach((bar, index) => {
            const city = this.cityData[index];
            if (!city) return;

            // 获取目标年份的人口数据
            let targetPopulation = city.population;
            if (city.populationHistory && city.populationHistory[year] !== undefined) {
                targetPopulation = city.populationHistory[year];
            }

            const targetHeight = Math.max(this.options.minBarHeight, targetPopulation * this.options.barHeightScale);

            // 重新创建几何体以更新高度
            bar.geometry.dispose();
            bar.geometry = new THREE.CylinderGeometry(
                this.options.barRadius,
                this.options.barRadius,
                targetHeight,
                16
            );
            bar.geometry.translate(0, targetHeight / 2, 0);

            // 更新颜色
            const newColor = this.getColorByPopulation(targetPopulation);
            bar.material.color.setHex(newColor);
            bar.material.emissive.setHex(newColor);

            // 更新国旗位置
            const flagSprite = bar.userData.flagSprite;
            if (flagSprite) {
                flagSprite.position.z = targetHeight + 3;
                
                // 更新国旗纹理（更新人口指示环颜色）
                const newTexture = this.createFlagTexture(city.countryCode, targetPopulation);
                flagSprite.material.map = newTexture;
                flagSprite.material.needsUpdate = true;
            }

            // 更新数据
            bar.userData.population = targetPopulation;
            bar.userData.currentYear = year;
            
            // 同步更新国旗的 userData
            if (flagSprite) {
                flagSprite.userData.population = targetPopulation;
                flagSprite.userData.currentYear = year;
            }
        });

        this.currentYear = year;
    }

    /**
     * 创建国旗纹理（用于更新）
     * @param {string} countryCode 
     * @param {number} population 
     * @returns {THREE.CanvasTexture}
     */
    createFlagTexture(countryCode, population) {
        const canvas = document.createElement('canvas');
        canvas.width = 64;
        canvas.height = 48;
        const ctx = canvas.getContext('2d');

        // 绘制圆形背景
        ctx.beginPath();
        ctx.arc(32, 24, 22, 0, Math.PI * 2);
        ctx.fillStyle = this.getFlagColor(countryCode);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();

        // 绘制国家代码
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(countryCode || 'UN', 32, 24);

        // 绘制人口指示环
        const ringColor = this.getColorByPopulation(population);
        const r = (ringColor >> 16) & 255;
        const g = (ringColor >> 8) & 255;
        const b = ringColor & 255;
        
        ctx.beginPath();
        ctx.arc(32, 24, 26, 0, Math.PI * 2);
        ctx.strokeStyle = `rgb(${r}, ${g}, ${b})`;
        ctx.lineWidth = 3;
        ctx.stroke();

        return new THREE.CanvasTexture(canvas);
    }

    /**
     * 动画过渡到指定年份
     * @param {number} targetYear - 目标年份
     * @param {number} duration - 动画持续时间（毫秒）
     */
    animateToYear(targetYear, duration = 500) {
        const startYear = this.currentYear;
        const startTime = Date.now();

        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);

            if (progress >= 1) {
                this.updateBarsForYear(targetYear);
                return;
            }

            // 使用缓动函数计算中间年份
            const easeProgress = 1 - Math.pow(1 - progress, 3);
            const currentYear = Math.round(startYear + (targetYear - startYear) * easeProgress);
            
            if (currentYear !== this.currentYear) {
                this.updateBarsForYear(currentYear);
            }

            requestAnimationFrame(animate);
        };

        animate();
    }

    /**
     * 清除所有柱状图
     */
    clearBars() {
        // 释放所有资源
        this.barMeshes.forEach(obj => {
            if (obj.geometry) {
                obj.geometry.dispose();
            }
            if (obj.material) {
                if (obj.material.map) {
                    obj.material.map.dispose();
                }
                obj.material.dispose();
            }
        });
        this.barMeshes = [];

        // 清除组中的所有子对象（城市组）
        while (this.barsGroup.children.length > 0) {
            const cityGroup = this.barsGroup.children[0];
            
            // 清除城市组中的子对象
            while (cityGroup.children.length > 0) {
                const child = cityGroup.children[0];
                cityGroup.remove(child);
            }
            
            this.barsGroup.remove(cityGroup);
        }
    }

    /**
     * 将数据图层添加到场景
     * @param {THREE.Scene} scene 
     */
    addTo(scene) {
        scene.add(this.barsGroup);
    }

    /**
     * 获取柱状图组
     */
    getBarsGroup() {
        return this.barsGroup;
    }

    /**
     * 获取所有柱状图网格（用于射线检测）
     */
    getBarMeshes() {
        return this.barMeshes;
    }

    /**
     * 获取城市数据
     */
    getCityData() {
        return this.cityData;
    }

    /**
     * 获取当前年份
     */
    getCurrentYear() {
        return this.currentYear;
    }

    /**
     * 根据国家代码获取城市数据
     * @param {string} countryCode - 国家代码
     */
    getCitiesByCountry(countryCode) {
        return this.cityData.filter(city => city.countryCode === countryCode);
    }

    /**
     * 销毁数据图层
     */
    dispose() {
        this.clearBars();
    }
}
