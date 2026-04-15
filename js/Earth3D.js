import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

/**
 * Earth3D 类 - 核心场景管理
 * 负责初始化 Scene、Camera、Renderer 和 OrbitControls
 * 管理全局光照和窗口自适应逻辑
 */
export class Earth3D {
    constructor(container = document.body) {
        this.container = container;
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.lights = {};
        
        this.init();
    }

    /**
     * 初始化核心场景
     */
    init() {
        // 创建场景
        this.scene = new THREE.Scene();
        this.scene.fog = new THREE.FogExp2(0x000000, 0.002);

        // 创建相机
        this.camera = new THREE.PerspectiveCamera(
            45, 
            window.innerWidth / window.innerHeight, 
            0.1, 
            1000
        );
        this.camera.position.set(0, 0, 280);

        // 创建渲染器
        this.renderer = new THREE.WebGLRenderer({ 
            antialias: true, 
            alpha: true 
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.container.appendChild(this.renderer.domElement);

        // 创建控制器
        this.controls = new OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        this.controls.minDistance = 120;
        this.controls.maxDistance = 500;
        this.controls.autoRotate = true;
        this.controls.autoRotateSpeed = 0.5;

        // 初始化光照
        this.initLights();

        // 绑定窗口自适应
        this.bindResize();
    }

    /**
     * 初始化全局光照
     */
    initLights() {
        // 环境光
        this.lights.ambient = new THREE.AmbientLight(0x404040, 2);
        this.scene.add(this.lights.ambient);

        // 方向光
        this.lights.directional = new THREE.DirectionalLight(0xffffff, 2);
        this.lights.directional.position.set(100, 50, 100);
        this.scene.add(this.lights.directional);

        // 点光源（地心发光）
        this.lights.point = new THREE.PointLight(0x0088ff, 1.5, 300);
        this.lights.point.position.set(0, 0, 0);
        this.scene.add(this.lights.point);
    }

    /**
     * 窗口自适应逻辑
     */
    bindResize() {
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });
    }

    /**
     * 渲染场景
     */
    render() {
        this.controls.update();
        this.renderer.render(this.scene, this.camera);
    }

    /**
     * 获取场景对象
     */
    getScene() {
        return this.scene;
    }

    /**
     * 获取相机对象
     */
    getCamera() {
        return this.camera;
    }

    /**
     * 获取控制器对象
     */
    getControls() {
        return this.controls;
    }

    /**
     * 获取渲染器对象
     */
    getRenderer() {
        return this.renderer;
    }

    /**
     * 聚焦到指定位置
     * @param {THREE.Vector3} targetPos - 目标位置
     * @param {number} distance - 相机距离
     * @param {Function} onComplete - 动画完成回调
     */
    focusOn(targetPos, distance = 40, onComplete = null) {
        this.controls.autoRotate = false;

        const cameraPos = targetPos.clone().normalize().multiplyScalar(100 + distance);
        const startPos = this.camera.position.clone();
        const startLookAt = this.controls.target.clone();

        let progress = 0;
        const animateFocus = () => {
            progress += 0.05;
            if (progress >= 1) {
                this.camera.position.copy(cameraPos);
                this.controls.target.copy(targetPos);
                this.controls.update();
                if (onComplete) onComplete();
                return;
            }

            this.camera.position.lerpVectors(startPos, cameraPos, progress);
            this.controls.target.lerpVectors(startLookAt, targetPos, progress);
            this.controls.update();
            requestAnimationFrame(animateFocus);
        };
        animateFocus();
    }

    /**
     * 销毁场景
     */
    dispose() {
        if (this.renderer) {
            this.renderer.dispose();
            this.container.removeChild(this.renderer.domElement);
        }
        if (this.controls) {
            this.controls.dispose();
        }
    }
}
