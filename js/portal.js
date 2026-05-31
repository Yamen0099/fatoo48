// Portal Effect - Three.js Time Portal
class PortalEffect {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.portalGroup = null;
        this.clock = null;
        this.particles = [];
        this.rings = [];
        this.isActive = false;
    }

    start() {
        this.isActive = true;
        this.initThree();
        this.createPortalRings();
        this.createEnergyParticles();
        this.createTimeLines();
        this.createShockwaves();
        this.animateCamera();
        this.animate();
    }

    initThree() {
        const canvas = document.getElementById('portal-canvas');
        if (!canvas) return;

        this.scene = new THREE.Scene();
        this.scene.background = null;
        this.scene.fog = new THREE.FogExp2(0x000000, 0.02);

        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.camera.position.set(0, 0, 5);

        this.renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);

        this.clock = new THREE.Clock();

        // Add ambient light
        const ambientLight = new THREE.AmbientLight(0x404040);
        this.scene.add(ambientLight);

        // Add point lights for dramatic effect
        const pointLight1 = new THREE.PointLight(0xff00ff, 1, 20);
        pointLight1.position.set(2, 2, 2);
        this.scene.add(pointLight1);

        const pointLight2 = new THREE.PointLight(0x00ffff, 1, 20);
        pointLight2.position.set(-2, -2, 2);
        this.scene.add(pointLight2);

        const centerLight = new THREE.PointLight(0xffaa00, 2, 15);
        centerLight.position.set(0, 0, 0);
        this.scene.add(centerLight);
    }

    createPortalRings() {
        const ringCount = 8;
        const colors = [0xff00ff, 0x00ffff, 0xffaa00, 0xff6600, 0xff0066];

        for (let i = 0; i < ringCount; i++) {
            const radius = 1 + i * 0.3;
            const tubeRadius = 0.03 + (i % 3) * 0.01;
            const geometry = new THREE.TorusGeometry(radius, tubeRadius, 64, 200);
            const material = new THREE.MeshStandardMaterial({
                color: colors[i % colors.length],
                emissive: colors[i % colors.length],
                emissiveIntensity: 0.5 + i * 0.1,
                metalness: 0.8,
                roughness: 0.2,
                transparent: true,
                opacity: 0.7
            });

            const ring = new THREE.Mesh(geometry, material);
            ring.userData = {
                speed: 0.5 + i * 0.2,
                axis: i % 3,
                radius: radius
            };
            this.scene.add(ring);
            this.rings.push(ring);
        }

        // Create outer energy ring
        const outerRingGeo = new THREE.TorusGeometry(3.5, 0.08, 128, 300);
        const outerRingMat = new THREE.MeshStandardMaterial({
            color: 0xffaa44,
            emissive: 0xff4400,
            emissiveIntensity: 0.8,
            metalness: 0.9,
            transparent: true
        });
        this.outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
        this.scene.add(this.outerRing);
    }

    createEnergyParticles() {
        const particleCount = 2000;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);

        for (let i = 0; i < particleCount; i++) {
            const angle = (i / particleCount) * Math.PI * 8;
            const radius = 1 + Math.random() * 3;
            const x = Math.cos(angle) * radius;
            const z = Math.sin(angle) * radius;
            const y = Math.sin(angle * 2) * 1.5;

            positions[i * 3] = x;
            positions[i * 3 + 1] = y;
            positions[i * 3 + 2] = z;

            const color = new THREE.Color().setHSL(0.55 + Math.random() * 0.2, 1, 0.5);
            colors[i * 3] = color.r;
            colors[i * 3 + 1] = color.g;
            colors[i * 3 + 2] = color.b;
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        const particleMaterial = new THREE.PointsMaterial({
            size: 0.05,
            vertexColors: true,
            blending: THREE.AdditiveBlending,
            transparent: true
        });

        this.particleSystem = new THREE.Points(geometry, particleMaterial);
        this.scene.add(this.particleSystem);

        const spiralCount = 500;
        const spiralGeo = new THREE.BufferGeometry();
        const spiralPositions = new Float32Array(spiralCount * 3);

        for (let i = 0; i < spiralCount; i++) {
            const t = i / spiralCount;
            const angle = t * Math.PI * 12;
            const radius = t * 4;
            const x = Math.cos(angle) * radius;
            const z = Math.sin(angle) * radius;
            const y = Math.sin(angle * 3) * 0.5;

            spiralPositions[i * 3] = x;
            spiralPositions[i * 3 + 1] = y;
            spiralPositions[i * 3 + 2] = z;
        }

        spiralGeo.setAttribute('position', new THREE.BufferAttribute(spiralPositions, 3));
        const spiralMat = new THREE.PointsMaterial({
            size: 0.03,
            color: 0xffaa66,
            blending: THREE.AdditiveBlending
        });
        this.spiralParticles = new THREE.Points(spiralGeo, spiralMat);
        this.scene.add(this.spiralParticles);
    }

    createTimeLines() {
        const lineCount = 50;
        const lines = [];

        for (let i = 0; i < lineCount; i++) {
            const points = [];
            const angle = (i / lineCount) * Math.PI * 2;
            const radius = 4;

            for (let t = 0; t <= 1; t += 0.05) {
                const x = Math.cos(angle) * radius * t;
                const z = Math.sin(angle) * radius * t;
                const y = Math.sin(angle * 5 + t * Math.PI * 4) * 1.5;
                points.push(new THREE.Vector3(x, y, z));
            }

            const geometry = new THREE.BufferGeometry().setFromPoints(points);
            const material = new THREE.LineBasicMaterial({
                color: 0x00aaff,
                transparent: true,
                opacity: 0.3
            });
            const line = new THREE.Line(geometry, material);
            this.scene.add(line);
            lines.push(line);
        }
        this.timeLines = lines;
    }

    createShockwaves() {
        const waveCount = 3;
        this.shockwaves = [];

        for (let i = 0; i < waveCount; i++) {
            const geometry = new THREE.SphereGeometry(0.5, 32, 32);
            const material = new THREE.MeshBasicMaterial({
                color: 0xff44aa,
                transparent: true,
                opacity: 0,
                side: THREE.BackSide
            });
            const wave = new THREE.Mesh(geometry, material);
            this.scene.add(wave);
            this.shockwaves.push({
                mesh: wave,
                active: false,
                scale: 1,
                opacity: 0
            });
        }
    }

    animateCamera() {
        const startTime = Date.now();
        const duration = 8000;

        const animateCameraMovement = () => {
            if (!this.isActive) return;

            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            const easeProgress = progress < 0.5 
                ? 4 * progress * progress * progress 
                : 1 - Math.pow(-2 * progress + 2, 3) / 2;

            const zoom = 5 - easeProgress * 3;
            const rotation = easeProgress * Math.PI * 0.5;
            
            this.camera.position.z = zoom;
            this.camera.position.x = Math.sin(rotation) * 1;
            this.camera.position.y = Math.cos(rotation * 0.5) * 0.5;
            this.camera.lookAt(0, 0, 0);

            if (progress < 1) {
                requestAnimationFrame(animateCameraMovement);
            }
        };

        animateCameraMovement();
    }

    createLightRays() {
        const rayCount = 12;
        this.lightRays = [];

        for (let i = 0; i < rayCount; i++) {
            const angle = (i / rayCount) * Math.PI * 2;
            const geometry = new THREE.CylinderGeometry(0.03, 0.1, 5, 8);
            const material = new THREE.MeshStandardMaterial({
                color: 0xffaa44,
                emissive: 0xff4400,
                emissiveIntensity: 0.5,
                transparent: true,
                opacity: 0.6
            });
            const ray = new THREE.Mesh(geometry, material);
            ray.position.x = Math.cos(angle) * 2;
            ray.position.z = Math.sin(angle) * 2;
            ray.rotation.z = angle;
            this.scene.add(ray);
            this.lightRays.push(ray);
        }
    }

    animate() {
        if (!this.isActive) return;

        const delta = this.clock.getDelta();
        const time = Date.now() * 0.002;

        this.rings.forEach((ring, index) => {
            ring.rotation.x += 0.01 * ring.userData.speed;
            ring.rotation.y += 0.02 * ring.userData.speed;
            ring.rotation.z += 0.005 * ring.userData.speed;
            
            const scale = 1 + Math.sin(time * 2 + index) * 0.05;
            ring.scale.set(scale, scale, scale);
        });

        if (this.outerRing) {
            this.outerRing.rotation.z += 0.01;
            this.outerRing.rotation.x += 0.005;
            this.outerRing.rotation.y += 0.008;
        }

        if (this.particleSystem) {
            this.particleSystem.rotation.y += 0.005;
            this.particleSystem.rotation.x += 0.003;
        }

        if (this.spiralParticles) {
            this.spiralParticles.rotation.y += 0.01;
            this.spiralParticles.rotation.z += 0.005;
        }

        if (this.timeLines) {
            this.timeLines.forEach((line, i) => {
                line.rotation.y += 0.002;
                line.rotation.x += 0.001 * (i % 3);
            });
        }

        if (Math.random() < 0.02) {
            this.triggerShockwave();
        }

        this.shockwaves.forEach(wave => {
            if (wave.active) {
                wave.scale += 0.05;
                wave.opacity -= 0.02;
                wave.mesh.scale.set(wave.scale, wave.scale, wave.scale);
                wave.mesh.material.opacity = wave.opacity;
                
                if (wave.opacity <= 0) {
                    wave.active = false;
                    wave.mesh.visible = false;
                }
            }
        });

        this.renderer.render(this.scene, this.camera);
        requestAnimationFrame(() => this.animate());
    }

    triggerShockwave() {
        for (let wave of this.shockwaves) {
            if (!wave.active) {
                wave.active = true;
                wave.scale = 1;
                wave.opacity = 0.8;
                wave.mesh.visible = true;
                wave.mesh.scale.set(1, 1, 1);
                wave.mesh.material.opacity = 0.8;
                break;
            }
        }
    }

    stop() {
        this.isActive = false;
        if (this.renderer) {
            this.renderer.dispose();
        }
    }
}

// Initialize portal when needed
window.PortalEffect = new PortalEffect();
