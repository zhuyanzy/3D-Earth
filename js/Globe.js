import * as THREE from 'three';

/**
 * Globe 类 - 地球对象
 * 封装 SphereGeometry 和 ShaderMaterial
 * 封装大气层的创建逻辑
 */
export class Globe {
    constructor(radius = 100) {
        this.radius = radius;
        this.earthMesh = null;
        this.atmosphereMesh = null;
        this.group = new THREE.Group();
        
        this.init();
    }

    /**
     * 初始化地球和大气层
     */
    init() {
        this.createEarth();
        this.createAtmosphere();
    }

    /**
     * 创建地球本体（使用程序化着色器）
     */
    createEarth() {
        const geometry = new THREE.SphereGeometry(this.radius, 64, 64);
        const material = new THREE.ShaderMaterial({
            vertexShader: this.getEarthVertexShader(),
            fragmentShader: this.getEarthFragmentShader()
        });

        this.earthMesh = new THREE.Mesh(geometry, material);
        this.earthMesh.name = 'earth';
        this.group.add(this.earthMesh);
    }

    /**
     * 创建大气层光晕
     */
    createAtmosphere() {
        const geometry = new THREE.SphereGeometry(this.radius * 1.02, 64, 64);
        const material = new THREE.ShaderMaterial({
            vertexShader: this.getAtmosphereVertexShader(),
            fragmentShader: this.getAtmosphereFragmentShader(),
            blending: THREE.AdditiveBlending,
            side: THREE.BackSide,
            transparent: true
        });

        this.atmosphereMesh = new THREE.Mesh(geometry, material);
        this.atmosphereMesh.name = 'atmosphere';
        this.group.add(this.atmosphereMesh);
    }

    /**
     * 地球顶点着色器
     */
    getEarthVertexShader() {
        return `
            varying vec2 vUv;
            varying vec3 vNormal;
            varying vec3 vPosition;
            
            void main() {
                vUv = uv;
                vNormal = normalize(normalMatrix * normal);
                vPosition = position;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
        `;
    }

    /**
     * 地球片段着色器
     */
    getEarthFragmentShader() {
        return `
            varying vec2 vUv;
            varying vec3 vNormal;
            
            // 简单的噪点函数模拟大陆轮廓
            float random(vec2 st) {
                return fract(sin(dot(st.xy, vec2(12.9898,78.233))) * 43758.5453123);
            }
            
            float noise(vec2 st) {
                vec2 i = floor(st);
                vec2 f = fract(st);
                float a = random(i);
                float b = random(i + vec2(1.0, 0.0));
                float c = random(i + vec2(0.0, 1.0));
                float d = random(i + vec2(1.0, 1.0));
                vec2 u = f*f*(3.0-2.0*f);
                return mix(a, b, u.x) + (c - a)* u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
            }
            
            void main() {
                // 生成多层噪点模拟地形
                float n = noise(vUv * 4.0);
                n += 0.5 * noise(vUv * 8.0);
                n += 0.25 * noise(vUv * 16.0);
                n = smoothstep(0.4, 0.6, n);
                
                vec3 oceanColor = vec3(0.04, 0.1, 0.18);
                vec3 landColor = vec3(0.1, 0.25, 0.15);
                
                vec3 finalColor = mix(oceanColor, landColor, n);
                
                // 添加边缘光照效果
                float intensity = pow(0.6 - dot(vNormal, vec3(0, 0, 1)), 2.0);
                finalColor += vec3(0.0, 0.3, 0.5) * intensity;

                gl_FragColor = vec4(finalColor, 1.0);
            }
        `;
    }

    /**
     * 大气层顶点着色器
     */
    getAtmosphereVertexShader() {
        return `
            varying vec3 vNormal;
            
            void main() {
                vNormal = normalize(normalMatrix * normal);
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
        `;
    }

    /**
     * 大气层片段着色器
     */
    getAtmosphereFragmentShader() {
        return `
            varying vec3 vNormal;
            
            void main() {
                float intensity = pow(0.7 - dot(vNormal, vec3(0, 0, 1)), 3.0);
                gl_FragColor = vec4(0.0, 0.5, 1.0, 1.0) * intensity;
            }
        `;
    }

    /**
     * 将地球添加到场景
     * @param {THREE.Scene} scene 
     */
    addTo(scene) {
        scene.add(this.group);
    }

    /**
     * 获取地球网格
     */
    getEarthMesh() {
        return this.earthMesh;
    }

    /**
     * 获取大气层网格
     */
    getAtmosphereMesh() {
        return this.atmosphereMesh;
    }

    /**
     * 获取地球组
     */
    getGroup() {
        return this.group;
    }

    /**
     * 获取地球半径
     */
    getRadius() {
        return this.radius;
    }

    /**
     * 设置地球旋转
     * @param {number} x 
     * @param {number} y 
     * @param {number} z 
     */
    setRotation(x, y, z) {
        this.group.rotation.set(x, y, z);
    }

    /**
     * 添加自转动画
     * @param {number} speed 
     */
    addRotation(speed = 0.001) {
        this.group.rotation.y += speed;
    }
}
