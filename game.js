class MinecraftSnake3D {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.snake = [];
        this.food = null;
        this.direction = { x: 1, y: 0, z: 0 };
        this.nextDirection = { x: 1, y: 0, z: 0 };
        this.gameRunning = false;
        this.gamePaused = false;
        this.score = 0;
        this.level = 1;
        this.gameSpeed = 200;
        this.lastUpdate = 0;

        // 游戏世界配置 - 增大到50x50，提供更多的游戏空间
        this.worldSize = { x: 50, y: 15, z: 50 };
        this.blockSize = 1;

        // 材质和纹理
        this.textures = {};
        this.materials = {};

        // 音频管理器
        this.audioManager = new AudioManager();

        // 子弹系统
        this.bullets = [];

        this.init();
    }

    init() {
        try {
            this.setupScene();
            this.setupRenderer();
            this.setupCamera();
            this.setupLighting();
            this.createMaterials();
            this.createWorld();
            this.createSnake();
            this.createFood();
            this.setupControls();
            this.setupEventListeners();
            this.startGame();
        } catch (error) {
            console.error('游戏初始化失败:', error);
            this.showError('游戏初始化失败，请刷新页面重试');
        }
    }

    setupScene() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x87CEEB); // 天空蓝色
        // 移除雾效以获得清晰的视野
        // this.scene.fog = new THREE.Fog(0x87CEEB, 30, 80); // 雾效已移除
    }

    setupRenderer() {
        try {
            this.renderer = new THREE.WebGLRenderer({
                canvas: this.canvas,
                antialias: true,
                alpha: false
            });

            // 设置渲染器大小为容器大小
            const container = document.getElementById('gameContainer');
            const width = container.clientWidth;
            const height = container.clientHeight;

            this.renderer.setSize(width, height);
            this.renderer.setPixelRatio(window.devicePixelRatio);
            this.renderer.shadowMap.enabled = true;
            this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
            this.renderer.outputEncoding = THREE.sRGBEncoding;
            this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
            this.renderer.toneMappingExposure = 1.0; // 从1.2降低到1.0，减少曝光

        } catch (error) {
            console.error('渲染器设置失败:', error);
            throw error;
        }
    }

    setupCamera() {
        try {
            const container = document.getElementById('gameContainer');
            const width = container.clientWidth;
            const height = container.clientHeight;

            this.camera = new THREE.PerspectiveCamera(
                50, // 视野角度调整到50°，更接近人眼自然视野
                width / height,
                0.1,
                1000
            );

            // 设置相机位置 - 进一步向上部移动，获得更俯视的角度，更好地观察整个50x50世界
            this.camera.position.set(0, 35, 60); // 调整到更俯视的角度：X轴居中，Y轴更高，Z轴更远
            this.camera.lookAt(0, 0, 0);

            // 添加轻微的相机摆动效果
            this.camera.userData = {
                originalPosition: this.camera.position.clone(),
                swayTime: 0
            };

        } catch (error) {
            console.error('相机设置失败:', error);
            throw error;
        }
    }

    setupLighting() {
        try {
            // 环境光 - 进一步降低强度以减少远距离区域的过亮现象
            const ambientLight = new THREE.AmbientLight(0x404040, 0.25); // 从0.35降低到0.25
            this.scene.add(ambientLight);

            // 主方向光 - 进一步降低强度，优化角度以减少远角强光
            const directionalLight = new THREE.DirectionalLight(0xffffff, 0.35); // 从0.45降低到0.35
            directionalLight.position.set(30, 25, 30); // 从(35,30,35)调整到(30,25,30)，更平缓的角度
            directionalLight.castShadow = true;

            // 设置阴影参数 - 优化阴影范围，减少远距离阴影失真
            directionalLight.shadow.mapSize.width = 1024;
            directionalLight.shadow.mapSize.height = 1024;
            directionalLight.shadow.camera.near = 0.5;
            directionalLight.shadow.camera.far = 120; // 从150减少到120
            directionalLight.shadow.camera.left = -60; // 从-70调整到-60
            directionalLight.shadow.camera.right = 60; // 从70调整到60
            directionalLight.shadow.camera.top = 60; // 从70调整到60
            directionalLight.shadow.camera.bottom = -60; // 从-70调整到-60
            directionalLight.shadow.bias = -0.0005;

            this.scene.add(directionalLight);

            // 移除点光源以减少额外的光照强度
            // 使用半球光来提供更自然的照明衰减
            const hemisphereLight = new THREE.HemisphereLight(0x87CEEB, 0x362d1d, 0.1);
            this.scene.add(hemisphereLight);

        } catch (error) {
            console.error('光照设置失败:', error);
            throw error;
        }
    }

    createMaterials() {
        try {
            // 创建高质量的材质
            this.materials = {
                grass: new THREE.MeshLambertMaterial({
                    color: 0x7CFC00,
                    transparent: false
                }),
                dirt: new THREE.MeshLambertMaterial({
                    color: 0x8B4513,
                    transparent: false
                }),
                stone: new THREE.MeshLambertMaterial({
                    color: 0x808080,
                    transparent: false
                }),
                wood: new THREE.MeshLambertMaterial({
                    color: 0x8B4513,
                    transparent: false
                }),
                snakeHead: new THREE.MeshPhongMaterial({
                    color: 0x00FF00,
                    shininess: 30,
                    transparent: false
                }),
                snakeBody: new THREE.MeshPhongMaterial({
                    color: 0x32CD32,
                    shininess: 20,
                    transparent: false
                }),
                food: new THREE.MeshPhongMaterial({
                    color: 0xFF4500,
                    shininess: 100,
                    emissive: 0xFF4500,
                    emissiveIntensity: 0.15, // 从0.2降低到0.15
                    transparent: false
                }),
                border: new THREE.MeshLambertMaterial({
                    color: 0x696969,
                    transparent: true,
                    opacity: 0.1 // 接近透明，只有10%不透明度
                }),
                bullet: new THREE.MeshPhongMaterial({
                    color: 0x00FFFF,
                    shininess: 80,
                    emissive: 0x00FFFF,
                    emissiveIntensity: 0.1, // 从0.2进一步降低到0.1
                    transparent: false
                })
            };

            // 创建纹理
            this.createTextures();

        } catch (error) {
            console.error('材质创建失败:', error);
            throw error;
        }
    }

    createTextures() {
        try {
            // 创建草地纹理
            const grassCanvas = document.createElement('canvas');
            grassCanvas.width = 32;
            grassCanvas.height = 32;
            const grassCtx = grassCanvas.getContext('2d');

            // 基础绿色
            grassCtx.fillStyle = '#7CFC00';
            grassCtx.fillRect(0, 0, 32, 32);

            // 添加像素化纹理
            grassCtx.fillStyle = '#32CD32';
            for (let i = 0; i < 20; i++) {
                const x = Math.floor(Math.random() * 32);
                const y = Math.floor(Math.random() * 32);
                grassCtx.fillRect(x, y, 2, 2);
            }

            // 添加深绿色点缀
            grassCtx.fillStyle = '#228B22';
            for (let i = 0; i < 10; i++) {
                const x = Math.floor(Math.random() * 32);
                const y = Math.floor(Math.random() * 32);
                grassCtx.fillRect(x, y, 1, 1);
            }

            const grassTexture = new THREE.CanvasTexture(grassCanvas);
            grassTexture.magFilter = THREE.NearestFilter;
            grassTexture.minFilter = THREE.NearestFilter;
            this.materials.grass.map = grassTexture;

            // 创建石头纹理
            const stoneCanvas = document.createElement('canvas');
            stoneCanvas.width = 32;
            stoneCanvas.height = 32;
            const stoneCtx = stoneCanvas.getContext('2d');

            stoneCtx.fillStyle = '#808080';
            stoneCtx.fillRect(0, 0, 32, 32);

            // 添加石头纹理
            stoneCtx.fillStyle = '#696969';
            for (let i = 0; i < 15; i++) {
                const x = Math.floor(Math.random() * 32);
                const y = Math.floor(Math.random() * 32);
                stoneCtx.fillRect(x, y, 2, 2);
            }

            stoneCtx.fillStyle = '#A9A9A9';
            for (let i = 0; i < 8; i++) {
                const x = Math.floor(Math.random() * 32);
                const y = Math.floor(Math.random() * 32);
                stoneCtx.fillRect(x, y, 1, 1);
            }

            const stoneTexture = new THREE.CanvasTexture(stoneCanvas);
            stoneTexture.magFilter = THREE.NearestFilter;
            stoneTexture.minFilter = THREE.NearestFilter;
            this.materials.stone.map = stoneTexture;

        } catch (error) {
            console.error('纹理创建失败:', error);
        }
    }

    createWorld() {
        try {
            // 创建地面
            this.createGround();

            // 创建边界墙
            this.createBoundaries();

            // 创建装饰
            this.createDecorations();

            // 添加天空盒效果
            this.createSkybox();

        } catch (error) {
            console.error('世界创建失败:', error);
            throw error;
        }
    }

    createGround() {
        const groundGeometry = new THREE.BoxGeometry(
            this.worldSize.x * this.blockSize,
            0.5, // 增加地面厚度
            this.worldSize.z * this.blockSize
        );

        const ground = new THREE.Mesh(groundGeometry, this.materials.grass);
        ground.position.y = -0.8; // 调整地面位置
        ground.receiveShadow = true;
        ground.castShadow = true;

        this.scene.add(ground);

        // 添加地面网格线效果
        const gridHelper = new THREE.GridHelper(
            this.worldSize.x * this.blockSize,
            this.worldSize.x,
            0x444444,
            0x444444
        );
        gridHelper.position.y = -0.79;
        gridHelper.material.opacity = 0.3;
        gridHelper.material.transparent = true;
        this.scene.add(gridHelper);
    }

    createBoundaries() {
        const wallHeight = 4; // 增加墙高度
        const wallThickness = 0.3;

        // 创建四面墙 - 使用接近透明的材质
        const walls = [
            { x: 0, z: this.worldSize.z / 2, width: this.worldSize.x, height: wallHeight, depth: wallThickness },
            { x: 0, z: -this.worldSize.z / 2, width: this.worldSize.x, height: wallHeight, depth: wallThickness },
            { x: -this.worldSize.x / 2, z: 0, width: wallThickness, height: wallHeight, depth: this.worldSize.z },
            { x: this.worldSize.x / 2, z: 0, width: wallThickness, height: wallHeight, depth: this.worldSize.z }
        ];

        walls.forEach((wall, index) => {
            const geometry = new THREE.BoxGeometry(wall.width, wall.height, wall.depth);
            const mesh = new THREE.Mesh(geometry, this.materials.border); // 使用接近透明的边界材质
            mesh.position.set(wall.x, wall.height / 2 - 0.5, wall.z);
            mesh.castShadow = false; // 透明物体不投射阴影，避免视觉干扰
            mesh.receiveShadow = true;

            // 添加一些随机变化让墙看起来更有趣
            if (index % 2 === 0) {
                mesh.rotation.y = Math.random() * 0.02;
            }

            this.scene.add(mesh);
        });
    }

    createDecorations() {
        // 创建更多样的装饰 - 增加装饰数量以适应更大的世界
        const decorationCount = Math.floor((this.worldSize.x * this.worldSize.z) / 200); // 根据世界大小计算装饰数量
        for (let i = 0; i < decorationCount; i++) {
            const type = Math.random();
            const x = (Math.random() - 0.5) * (this.worldSize.x - 8);
            const z = (Math.random() - 0.5) * (this.worldSize.z - 8);

            if (type < 0.5) {
                this.createTree(x, z);
            } else {
                this.createRock(x, z);
            }
        }
    }

    createTree(x, z) {
        // 树干 - 使用圆柱体几何
        const trunkGeometry = new THREE.CylinderGeometry(0.2, 0.3, 2.5, 8);
        const trunk = new THREE.Mesh(trunkGeometry, this.materials.wood);
        trunk.position.set(x, 0.5, z);
        trunk.castShadow = true;
        trunk.receiveShadow = true;
        this.scene.add(trunk);

        // 树冠 - 多层次
        const leavesGeometry = new THREE.BoxGeometry(1.8, 1.8, 1.8);
        const leaves = new THREE.Mesh(leavesGeometry, this.materials.snakeBody);
        leaves.position.set(x, 1.8, z);
        leaves.castShadow = true;
        leaves.receiveShadow = true;
        this.scene.add(leaves);

        // 添加小树冠
        const smallLeavesGeometry = new THREE.BoxGeometry(1.2, 1.2, 1.2);
        const smallLeaves = new THREE.Mesh(smallLeavesGeometry, this.materials.snakeBody);
        smallLeaves.position.set(x + 0.5, 2.5, z + 0.3);
        smallLeaves.castShadow = true;
        this.scene.add(smallLeaves);
    }

    createRock(x, z) {
        const rockGeometry = new THREE.DodecahedronGeometry(0.5 + Math.random() * 0.5);
        const rock = new THREE.Mesh(rockGeometry, this.materials.stone);
        rock.position.set(x, -0.3, z);
        rock.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
        rock.castShadow = true;
        rock.receiveShadow = true;
        this.scene.add(rock);
    }

    createSkybox() {
        // 创建天空渐变效果 - 进一步扩大天空盒以适应50x50的世界
        const skyGeometry = new THREE.SphereGeometry(160, 32, 32);
        const skyMaterial = new THREE.MeshBasicMaterial({
            color: 0x87CEEB,
            side: THREE.BackSide,
            transparent: true,
            opacity: 0.8
        });

        const sky = new THREE.Mesh(skyGeometry, skyMaterial);
        this.scene.add(sky);
    }

    createSnake() {
        this.snake = [];
        const startX = Math.floor(this.worldSize.x / 2);
        const startZ = Math.floor(this.worldSize.z / 2);

        for (let i = 0; i < 3; i++) {
            const segment = this.createSnakeSegment(startX - i, 0, startZ, i === 0);
            this.snake.push(segment);
        }
    }

    createSnakeSegment(x, y, z, isHead = false) {
        const geometry = new THREE.BoxGeometry(0.9, 0.9, 0.9); // 稍微大一点
        const material = isHead ? this.materials.snakeHead : this.materials.snakeBody;
        const segment = new THREE.Mesh(geometry, material);

        // 更精确的位置计算
        segment.position.set(
            (x - this.worldSize.x / 2 + 0.5) * this.blockSize,
            y * this.blockSize + 0.2, // 稍微抬高
            (z - this.worldSize.z / 2 + 0.5) * this.blockSize
        );

        segment.castShadow = true;
        segment.receiveShadow = true;

        // 添加发光效果给蛇头
        if (isHead) {
            segment.material.emissive = new THREE.Color(0x004400);
            segment.material.emissiveIntensity = 0.1;
        }

        this.scene.add(segment);

        return {
            mesh: segment,
            gridX: x,
            gridY: y,
            gridZ: z
        };
    }

    createFood() {
        this.removeFood();

        let x, y, z;
        let attempts = 0;
        do {
            x = Math.floor(Math.random() * this.worldSize.x);
            y = 0;
            z = Math.floor(Math.random() * this.worldSize.z);
            attempts++;
        } while (this.isSnakePosition(x, y, z) && attempts < 100);

        const geometry = new THREE.BoxGeometry(0.7, 0.7, 0.7);
        this.food = new THREE.Mesh(geometry, this.materials.food);

        this.food.position.set(
            (x - this.worldSize.x / 2 + 0.5) * this.blockSize,
            y * this.blockSize + 0.5,
            (z - this.worldSize.z / 2 + 0.5) * this.blockSize
        );

        this.food.castShadow = true;
        this.food.receiveShadow = true;
        this.food.userData = { gridX: x, gridY: y, gridZ: z };

        this.scene.add(this.food);
    }

    removeFood() {
        if (this.food) {
            this.scene.remove(this.food);
            this.food = null;
        }
    }

    isSnakePosition(x, y, z) {
        return this.snake.some(segment =>
            segment.gridX === x && segment.gridY === y && segment.gridZ === z
        );
    }

    setupControls() {
        this.keys = {};
        document.addEventListener('keydown', (event) => {
            this.keys[event.code] = true;
            this.handleKeyPress(event);
        });

        document.addEventListener('keyup', (event) => {
            this.keys[event.code] = false;
        });
    }

    handleKeyPress(event) {
        // 空格键暂停功能 - 在任何状态下都能工作
        if (event.code === 'Space') {
            event.preventDefault();
            this.togglePause();
            return;
        }

        // 如果游戏没有运行，只处理重新开始键
        if (!this.gameRunning) {
            if (event.code === 'KeyR') {
                this.restart();
            }
            return;
        }

        // 如果游戏暂停了，只处理重新开始键
        if (this.gamePaused) {
            if (event.code === 'KeyR') {
                this.restart();
            }
            return;
        }

        // 处理U键发射子弹
        if (event.code === 'KeyU') {
            this.shootBullet();
            return;
        }

        // 正常游戏状态下的移动控制
        const oldDirection = { ...this.nextDirection };

        switch (event.code) {
            case 'KeyW':
            case 'ArrowUp':
                if (oldDirection.z !== 1) {
                    this.nextDirection = { x: 0, y: 0, z: -1 };
                }
                break;
            case 'KeyS':
            case 'ArrowDown':
                if (oldDirection.z !== -1) {
                    this.nextDirection = { x: 0, y: 0, z: 1 };
                }
                break;
            case 'KeyA':
            case 'ArrowLeft':
                if (oldDirection.x !== 1) {
                    this.nextDirection = { x: -1, y: 0, z: 0 };
                }
                break;
            case 'KeyD':
            case 'ArrowRight':
                if (oldDirection.x !== -1) {
                    this.nextDirection = { x: 1, y: 0, z: 0 };
                }
                break;
            case 'KeyR':
                this.restart();
                break;
        }
    }

    setupEventListeners() {
        window.addEventListener('resize', () => {
            this.onWindowResize();
        });
    }

    onWindowResize() {
        try {
            const container = document.getElementById('gameContainer');
            const width = container.clientWidth;
            const height = container.clientHeight;

            this.camera.aspect = width / height;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(width, height);
        } catch (error) {
            console.error('窗口大小调整失败:', error);
        }
    }

    startGame() {
        this.gameRunning = true;
        this.gamePaused = false;
        this.score = 0;
        this.level = 1;
        this.updateUI();
        this.gameLoop();
    }

    gameLoop(currentTime = 0) {
        if (!this.gameRunning) return;

        requestAnimationFrame((time) => this.gameLoop(time));

        if (this.gamePaused) return;

        const deltaTime = currentTime - this.lastUpdate;

        if (deltaTime >= this.gameSpeed) {
            this.update();
            this.lastUpdate = currentTime;
        }

        this.animateFood();
        this.animateCamera();
        this.updateBullets();
        this.render();
    }

    animateFood() {
        if (this.food) {
            this.food.rotation.x += 0.03;
            this.food.rotation.y += 0.04;
            this.food.rotation.z += 0.02;

            // 添加上下浮动效果
            const baseY = this.food.userData.gridY * this.blockSize + 0.5;
            this.food.position.y = baseY + Math.sin(Date.now() * 0.005) * 0.3;

            // 添加发光脉冲效果 - 降低强度避免曝光过度
            const intensity = 0.1 + Math.sin(Date.now() * 0.008) * 0.08;
            this.food.material.emissiveIntensity = intensity;
        }
    }

    animateCamera() {
        // 轻微的相机摆动效果 - 调整为适合俯视角度的摆动
        if (this.camera.userData) {
            this.camera.userData.swayTime += 0.008; // 稍微降低摆动频率
            const swayAmount = 0.2; // 进一步减少摆动幅度到0.2，避免俯视角度下的视觉干扰
            // 主要在地面上做轻微的圆周摆动，保持俯视角度
            this.camera.position.x = this.camera.userData.originalPosition.x + Math.sin(this.camera.userData.swayTime) * swayAmount;
            this.camera.position.z = this.camera.userData.originalPosition.z + Math.cos(this.camera.userData.swayTime * 0.7) * swayAmount;
            // Y轴保持相对稳定，只做极轻微的摆动
            this.camera.position.y = this.camera.userData.originalPosition.y + Math.sin(this.camera.userData.swayTime * 1.3) * swayAmount * 0.1;
        }
    }

    update() {
        this.direction = { ...this.nextDirection };

        const head = this.snake[0];
        const newHead = {
            gridX: head.gridX + this.direction.x,
            gridY: head.gridY + this.direction.y,
            gridZ: head.gridZ + this.direction.z
        };

        // 检查碰撞
        if (this.checkCollision(newHead)) {
            this.gameOver();
            return;
        }

        // 移动蛇
        this.moveSnake(newHead);
        this.audioManager.playMoveSound();

        // 检查是否吃到食物
        if (this.food && newHead.gridX === this.food.userData.gridX &&
            newHead.gridY === this.food.userData.gridY &&
            newHead.gridZ === this.food.userData.gridZ) {
            this.eatFood();
        }

        this.updateUI();
    }

    checkCollision(head) {
        // 检查边界碰撞
        if (head.gridX < 0 || head.gridX >= this.worldSize.x ||
            head.gridZ < 0 || head.gridZ >= this.worldSize.z) {
            return true;
        }

        // 检查自身碰撞
        return this.snake.some(segment =>
            segment.gridX === head.gridX &&
            segment.gridY === head.gridY &&
            segment.gridZ === head.gridZ
        );
    }

    moveSnake(newHead) {
        // 创建新的头部
        const headSegment = this.createSnakeSegment(
            newHead.gridX, newHead.gridY, newHead.gridZ, true
        );

        // 更新旧头部材质
        if (this.snake.length > 0) {
            const oldHead = this.snake[0];
            oldHead.mesh.material = this.materials.snakeBody;
            oldHead.mesh.material.emissive = new THREE.Color(0x000000);
            oldHead.mesh.material.emissiveIntensity = 0;
        }

        this.snake.unshift(headSegment);

        // 如果没有吃到食物，移除尾部
        if (!this.food || newHead.gridX !== this.food.userData.gridX ||
            newHead.gridY !== this.food.userData.gridY ||
            newHead.gridZ !== this.food.userData.gridZ) {
            const tail = this.snake.pop();
            this.scene.remove(tail.mesh);
        }
    }

    eatFood() {
        this.score += 10;
        this.removeFood();
        this.createFood();
        this.audioManager.playEatSound();

        // 每吃5个食物升一级，或者每10个子弹击中升一级
        if (this.score % 50 === 0) {
            this.levelUp();
        }

        // 有概率额外生成一个食物（增加果实出现频率）
        if (Math.random() < 0.3) { // 30%概率额外生成一个食物
            setTimeout(() => {
                if (this.gameRunning && !this.gamePaused) {
                    this.createFood();
                }
            }, 1000); // 1秒后额外生成
        }
    }

    levelUp() {
        this.level++;
        this.gameSpeed = Math.max(100, this.gameSpeed - 20);

        // 播放升级音效
        this.audioManager.playLevelUpSound();

        // 添加升级特效
        this.showLevelUpEffect();
    }

    showLevelUpEffect() {
        // 升级特效 - 改变背景颜色和添加粒子效果
        const originalColor = this.renderer.getClearColor().getHex();
        this.renderer.setClearColor(0xFFD700, 1);

        // 添加临时闪光效果
        const flash = document.createElement('div');
        flash.style.position = 'absolute';
        flash.style.top = '0';
        flash.style.left = '0';
        flash.style.width = '100%';
        flash.style.height = '100%';
        flash.style.background = 'rgba(255, 215, 0, 0.3)';
        flash.style.pointerEvents = 'none';
        flash.style.zIndex = '50';
        document.getElementById('gameContainer').appendChild(flash);

        setTimeout(() => {
            this.renderer.setClearColor(originalColor, 1);
            if (flash.parentNode) {
                flash.parentNode.removeChild(flash);
            }
        }, 800);
    }

    gameOver() {
        this.gameRunning = false;

        // 清理暂停指示器
        const pauseIndicator = document.getElementById('pauseIndicator');
        if (pauseIndicator) {
            pauseIndicator.remove();
        }

        document.getElementById('finalScore').textContent = this.score;
        document.getElementById('finalLength').textContent = this.snake.length;
        document.getElementById('gameOver').style.display = 'block';
        this.audioManager.playGameOverSound();
    }

    restart() {
        // 清理暂停指示器
        const pauseIndicator = document.getElementById('pauseIndicator');
        if (pauseIndicator) {
            pauseIndicator.remove();
        }

        // 清理现有游戏对象
        this.snake.forEach(segment => {
            this.scene.remove(segment.mesh);
        });
        this.removeFood();

        // 清理场景中的其他装饰元素（保留基础环境）
        const toRemove = [];
        this.scene.traverse((child) => {
            if (child.userData && child.userData.isDecoration) {
                toRemove.push(child);
            }
        });
        toRemove.forEach(obj => this.scene.remove(obj));

        // 重置游戏状态
        this.snake = [];
        this.direction = { x: 1, y: 0, z: 0 };
        this.nextDirection = { x: 1, y: 0, z: 0 };
        this.score = 0;
        this.level = 1;
        this.gameSpeed = 200;
        this.gameRunning = true;
        this.gamePaused = false;

        // 隐藏游戏结束界面
        document.getElementById('gameOver').style.display = 'none';

        // 重新创建游戏对象
        this.createSnake();
        this.createFood();
        this.createDecorations(); // 重新创建装饰
        this.updateUI();

        // 重新开始游戏循环
        this.lastUpdate = 0;
        this.gameLoop();
    }

    shootBullet() {
        if (!this.snake || this.snake.length === 0) return;

        // 获取蛇头位置和方向
        const head = this.snake[0];
        const headPos = head.mesh.position.clone();

        // 创建子弹
        const bulletGeometry = new THREE.SphereGeometry(0.2, 8, 8);
        const bullet = new THREE.Mesh(bulletGeometry, this.materials.bullet);

        // 设置子弹初始位置（稍微在蛇头前面）
        bullet.position.copy(headPos);
        bullet.position.y += 0.5; // 稍微抬高一点

        // 设置子弹方向（蛇当前移动方向）
        const bulletDirection = { ...this.direction };

        // 添加一些偏移让子弹从蛇头前方发射
        bullet.position.x += bulletDirection.x * 0.8;
        bullet.position.z += bulletDirection.z * 0.8;

        bullet.castShadow = true;
        bullet.userData = {
            direction: bulletDirection,
            speed: 0.8,
            lifetime: 0,
            maxLifetime: 100 // 子弹最大生命周期（帧数）
        };

        this.scene.add(bullet);
        this.bullets.push(bullet);

        // 播放发射音效
        this.audioManager.playMoveSound(); // 使用移动音效作为发射音效
    }

    updateBullets() {
        // 更新所有子弹
        for (let i = this.bullets.length - 1; i >= 0; i--) {
            const bullet = this.bullets[i];
            const userData = bullet.userData;

            // 移动子弹
            bullet.position.x += userData.direction.x * userData.speed;
            bullet.position.z += userData.direction.z * userData.speed;

            // 添加子弹旋转效果
            bullet.rotation.x += 0.1;
            bullet.rotation.y += 0.15;

            // 更新生命周期
            userData.lifetime++;

            // 检查子弹是否超出世界边界或达到最大生命周期
            const worldBounds = this.worldSize.x / 2;
            if (Math.abs(bullet.position.x) > worldBounds + 5 ||
                Math.abs(bullet.position.z) > worldBounds + 5 ||
                userData.lifetime > userData.maxLifetime) {

                // 移除子弹
                this.scene.remove(bullet);
                this.bullets.splice(i, 1);
                continue;
            }

            // 检查子弹是否击中食物
            if (this.food) {
                const foodPos = this.food.position;
                const distance = bullet.position.distanceTo(foodPos);
                if (distance < 1.0) { // 击中食物
                    this.hitFoodWithBullet();
                    this.scene.remove(bullet);
                    this.bullets.splice(i, 1);
                    continue;
                }
            }
        }
    }

    hitFoodWithBullet() {
        // 子弹击中食物的特效
        this.score += 5; // 子弹击中食物获得5分
        this.removeFood();
        this.createFood();

        // 播放击中音效
        this.audioManager.playEatSound(); // 使用现有的吃食物音效

        // 创建击中特效
        this.createHitEffect(this.food.position);

        // 子弹击中后也有概率额外生成食物（进一步增加频率）
        if (Math.random() < 0.4) { // 40%概率额外生成一个食物
            setTimeout(() => {
                if (this.gameRunning && !this.gamePaused) {
                    this.createFood();
                }
            }, 800); // 0.8秒后额外生成
        }
    }

    createHitEffect(position) {
        // 创建简单的击中特效
        const effectGeometry = new THREE.RingGeometry(0.5, 1.5, 8);
        const effectMaterial = new THREE.MeshBasicMaterial({
            color: 0xFFFF00,
            transparent: true,
            opacity: 0.8
        });
        const effect = new THREE.Mesh(effectGeometry, effectMaterial);
        effect.position.copy(position);
        effect.position.y += 0.5;
        this.scene.add(effect);

        // 动画效果
        let scale = 1;
        let opacity = 0.8;
        const animateEffect = () => {
            scale += 0.1;
            opacity -= 0.05;
            effect.scale.set(scale, scale, scale);
            effect.material.opacity = opacity;
            effect.rotation.z += 0.1;

            if (opacity > 0) {
                requestAnimationFrame(animateEffect);
            } else {
                this.scene.remove(effect);
            }
        };
        animateEffect();
    }

    togglePause() {
        // 切换暂停状态
        this.gamePaused = !this.gamePaused;
        this.showPauseIndicator();

        // 播放暂停音效
        if (this.gamePaused) {
            this.audioManager.playTone(300, 0.1, 'sine', 0.3);
        } else {
            this.audioManager.playTone(400, 0.1, 'sine', 0.3);
        }
    }

    showPauseIndicator() {
        // 移除现有的暂停指示器
        const existingIndicator = document.getElementById('pauseIndicator');
        if (existingIndicator) {
            existingIndicator.remove();
        }

        if (this.gamePaused) {
            // 创建暂停指示器
            const pauseIndicator = document.createElement('div');
            pauseIndicator.id = 'pauseIndicator';
            pauseIndicator.style.position = 'absolute';
            pauseIndicator.style.top = '50%';
            pauseIndicator.style.left = '50%';
            pauseIndicator.style.transform = 'translate(-50%, -50%)';
            pauseIndicator.style.background = 'rgba(0, 0, 0, 0.8)';
            pauseIndicator.style.color = 'white';
            pauseIndicator.style.padding = '20px 40px';
            pauseIndicator.style.borderRadius = '15px';
            pauseIndicator.style.textAlign = 'center';
            pauseIndicator.style.fontSize = '24px';
            pauseIndicator.style.fontWeight = 'bold';
            pauseIndicator.style.zIndex = '300';
            pauseIndicator.style.border = '3px solid #FFD700';
            pauseIndicator.style.boxShadow = '0 0 20px rgba(255, 215, 0, 0.5)';
            pauseIndicator.innerHTML = `
                <div style="font-size: 48px; margin-bottom: 10px;">⏸️</div>
                <div>游戏已暂停</div>
                <div style="font-size: 14px; margin-top: 10px; opacity: 0.8;">
                    按空格键继续 | 按R键重新开始
                </div>
            `;

            document.getElementById('gameContainer').appendChild(pauseIndicator);
        }
    }

    updateUI() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('length').textContent = this.snake.length;
        document.getElementById('level').textContent = this.level;
    }

    render() {
        try {
            this.renderer.render(this.scene, this.camera);
        } catch (error) {
            console.error('渲染失败:', error);
        }
    }

    showError(message) {
        const errorDiv = document.createElement('div');
        errorDiv.style.position = 'absolute';
        errorDiv.style.top = '50%';
        errorDiv.style.left = '50%';
        errorDiv.style.transform = 'translate(-50%, -50%)';
        errorDiv.style.background = 'rgba(255, 0, 0, 0.8)';
        errorDiv.style.color = 'white';
        errorDiv.style.padding = '20px';
        errorDiv.style.borderRadius = '10px';
        errorDiv.style.textAlign = 'center';
        errorDiv.style.zIndex = '1000';
        errorDiv.innerHTML = `
            <h3>游戏错误</h3>
            <p>${message}</p>
            <button onclick="location.reload()" style="margin-top: 10px; padding: 5px 15px;">刷新页面</button>
        `;

        document.getElementById('gameContainer').appendChild(errorDiv);
    }
}

// 初始化游戏
let game;
window.addEventListener('load', () => {
    try {
        game = new MinecraftSnake3D();
    } catch (error) {
        console.error('游戏初始化失败:', error);
        alert('游戏初始化失败，请检查浏览器控制台获取详细信息。');
    }
});

// 音频控制函数
function toggleAudio() {
    if (game && game.audioManager) {
        game.audioManager.toggle();
        const button = document.getElementById('audioToggle');
        button.textContent = game.audioManager.enabled ? '🔊 音效' : '🔇 音效';
    }
}

function updateVolume(value) {
    if (game && game.audioManager) {
        game.audioManager.setVolume(value / 100);
    }
}

// 用户交互时恢复音频上下文
document.addEventListener('click', () => {
    if (game && game.audioManager) {
        game.audioManager.resumeAudioContext();
    }
}, { once: true });

document.addEventListener('keydown', () => {
    if (game && game.audioManager) {
        game.audioManager.resumeAudioContext();
    }
}, { once: true });