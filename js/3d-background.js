// Premium 3D Animated Background using Three.js
class Background3D {
    constructor() {
        this.canvas = document.getElementById('bg-canvas');
        if (!this.canvas) return;
        
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.renderer = new THREE.WebGLRenderer({ 
            canvas: this.canvas, 
            alpha: true,
            antialias: true,
            powerPreference: "high-performance"
        });
        
        this.particles = [];
        this.geometries = [];
        this.mouse = { x: 0, y: 0 };
        this.targetMouse = { x: 0, y: 0 };
        this.clock = new THREE.Clock();
        
        this.init();
    }
    
    init() {
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        
        this.camera.position.z = 50;
        
        this.createParticleField();
        this.createFloatingGeometries();
        this.createAmbientGlow();
        this.createConnectionLines();
        
        window.addEventListener('resize', () => this.onResize());
        window.addEventListener('mousemove', (e) => this.onMouseMove(e));
        
        this.animate();
    }
    
    createParticleField() {
        const particleCount = 300;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);
        const sizes = new Float32Array(particleCount);
        
        const colorPalette = [
            { r: 0.39, g: 0.4, b: 0.95 },
            { r: 0.55, g: 0.36, b: 0.96 },
            { r: 0.93, g: 0.28, b: 0.6 },
            { r: 0.02, g: 0.71, b: 0.83 },
            { r: 0.38, g: 0.65, b: 0.98 }
        ];
        
        for (let i = 0; i < particleCount; i++) {
            const i3 = i * 3;
            
            positions[i3] = (Math.random() - 0.5) * 150;
            positions[i3 + 1] = (Math.random() - 0.5) * 150;
            positions[i3 + 2] = (Math.random() - 0.5) * 80 - 20;
            
            const color = colorPalette[Math.floor(Math.random() * colorPalette.length)];
            colors[i3] = color.r;
            colors[i3 + 1] = color.g;
            colors[i3 + 2] = color.b;
            
            sizes[i] = Math.random() * 2 + 0.5;
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
        
        const material = new THREE.PointsMaterial({
            size: 1.5,
            vertexColors: true,
            transparent: true,
            opacity: 0.6,
            blending: THREE.NormalBlending,
            sizeAttenuation: true
        });
        
        this.particleSystem = new THREE.Points(geometry, material);
        this.scene.add(this.particleSystem);
    }
    
    createFloatingGeometries() {
        const geometryTypes = [
            () => new THREE.IcosahedronGeometry(1.5, 0),
            () => new THREE.OctahedronGeometry(1.5, 0),
            () => new THREE.TetrahedronGeometry(1.5, 0),
            () => new THREE.TorusGeometry(1, 0.4, 8, 24),
            () => new THREE.TorusKnotGeometry(0.8, 0.3, 64, 8, 2, 3)
        ];
        
        const colors = [0x6366f1, 0x8b5cf6, 0xec4899, 0x06b6d4, 0x3b82f6];
        
        for (let i = 0; i < 12; i++) {
            const geometryFn = geometryTypes[Math.floor(Math.random() * geometryTypes.length)];
            const geometry = geometryFn();
            
            const material = new THREE.MeshBasicMaterial({
                color: colors[Math.floor(Math.random() * colors.length)],
                wireframe: true,
                transparent: true,
                opacity: 0.15
            });
            
            const mesh = new THREE.Mesh(geometry, material);
            
            mesh.position.x = (Math.random() - 0.5) * 100;
            mesh.position.y = (Math.random() - 0.5) * 60;
            mesh.position.z = (Math.random() - 0.5) * 40 - 20;
            
            mesh.rotation.x = Math.random() * Math.PI;
            mesh.rotation.y = Math.random() * Math.PI;
            
            const scale = Math.random() * 2.5 + 1;
            mesh.scale.set(scale, scale, scale);
            
            mesh.userData = {
                rotationSpeed: {
                    x: (Math.random() - 0.5) * 0.008,
                    y: (Math.random() - 0.5) * 0.008,
                    z: (Math.random() - 0.5) * 0.004
                },
                floatSpeed: Math.random() * 0.3 + 0.2,
                floatOffset: Math.random() * Math.PI * 2,
                originalY: mesh.position.y
            };
            
            this.geometries.push(mesh);
            this.scene.add(mesh);
        }
    }
    
    createAmbientGlow() {
        const glowGeometry = new THREE.SphereGeometry(30, 32, 32);
        const glowMaterial = new THREE.ShaderMaterial({
            uniforms: {
                time: { value: 0 },
                color1: { value: new THREE.Color(0x6366f1) },
                color2: { value: new THREE.Color(0xec4899) },
                color3: { value: new THREE.Color(0x06b6d4) }
            },
            vertexShader: `
                varying vec2 vUv;
                varying vec3 vPosition;
                void main() {
                    vUv = uv;
                    vPosition = position;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform float time;
                uniform vec3 color1;
                uniform vec3 color2;
                uniform vec3 color3;
                varying vec2 vUv;
                varying vec3 vPosition;
                
                void main() {
                    float noise1 = sin(vPosition.x * 0.3 + time * 0.5) * sin(vPosition.y * 0.3 + time * 0.3);
                    float noise2 = cos(vPosition.z * 0.3 + time * 0.4) * sin(vPosition.x * 0.2 + time * 0.2);
                    float blend = (noise1 + noise2) * 0.5 + 0.5;
                    
                    vec3 color = mix(color1, color2, blend);
                    color = mix(color, color3, sin(time * 0.2) * 0.5 + 0.5);
                    
                    float alpha = 0.03 * (1.0 - length(vUv - 0.5) * 1.5);
                    alpha = max(alpha, 0.0);
                    
                    gl_FragColor = vec4(color, alpha);
                }
            `,
            transparent: true,
            side: THREE.BackSide,
            blending: THREE.NormalBlending
        });
        
        this.glowSphere = new THREE.Mesh(glowGeometry, glowMaterial);
        this.glowSphere.position.z = -30;
        this.scene.add(this.glowSphere);
    }
    
    createConnectionLines() {
        const lineGeometry = new THREE.BufferGeometry();
        const lineCount = 20;
        const positions = new Float32Array(lineCount * 6);
        
        for (let i = 0; i < lineCount; i++) {
            const i6 = i * 6;
            positions[i6] = (Math.random() - 0.5) * 100;
            positions[i6 + 1] = (Math.random() - 0.5) * 60;
            positions[i6 + 2] = (Math.random() - 0.5) * 40 - 20;
            positions[i6 + 3] = (Math.random() - 0.5) * 100;
            positions[i6 + 4] = (Math.random() - 0.5) * 60;
            positions[i6 + 5] = (Math.random() - 0.5) * 40 - 20;
        }
        
        lineGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        
        const lineMaterial = new THREE.LineBasicMaterial({
            color: 0x6366f1,
            transparent: true,
            opacity: 0.1,
            blending: THREE.NormalBlending
        });
        
        this.connectionLines = new THREE.LineSegments(lineGeometry, lineMaterial);
        this.scene.add(this.connectionLines);
    }
    
    onResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }
    
    onMouseMove(event) {
        this.targetMouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        this.targetMouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
    }
    
    animate() {
        requestAnimationFrame(() => this.animate());
        
        const time = this.clock.getElapsedTime();
        
        // Smooth mouse follow
        this.mouse.x += (this.targetMouse.x - this.mouse.x) * 0.03;
        this.mouse.y += (this.targetMouse.y - this.mouse.y) * 0.03;
        
        // Animate particles
        if (this.particleSystem) {
            this.particleSystem.rotation.y = time * 0.02;
            this.particleSystem.rotation.x = Math.sin(time * 0.1) * 0.1;
            
            const positions = this.particleSystem.geometry.attributes.position.array;
            for (let i = 0; i < positions.length; i += 3) {
                positions[i + 1] += Math.sin(time + positions[i] * 0.01) * 0.01;
            }
            this.particleSystem.geometry.attributes.position.needsUpdate = true;
        }
        
        // Animate geometries
        this.geometries.forEach((mesh) => {
            mesh.rotation.x += mesh.userData.rotationSpeed.x;
            mesh.rotation.y += mesh.userData.rotationSpeed.y;
            mesh.rotation.z += mesh.userData.rotationSpeed.z;
            
            mesh.position.y = mesh.userData.originalY + 
                Math.sin(time * mesh.userData.floatSpeed + mesh.userData.floatOffset) * 3;
            
            // Mouse interaction
            mesh.position.x += this.mouse.x * 0.3;
            mesh.position.y += this.mouse.y * 0.3;
        });
        
        // Animate glow sphere
        if (this.glowSphere) {
            this.glowSphere.material.uniforms.time.value = time;
            this.glowSphere.rotation.y = time * 0.05;
            this.glowSphere.rotation.x = Math.sin(time * 0.1) * 0.2;
        }
        
        // Camera movement
        this.camera.position.x = this.mouse.x * 3;
        this.camera.position.y = this.mouse.y * 2;
        this.camera.lookAt(this.scene.position);
        
        this.renderer.render(this.scene, this.camera);
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    new Background3D();
});
