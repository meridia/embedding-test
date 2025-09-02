// Three.js Word Embedding Visualization
class WordEmbeddingVisualizer {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.points = [];
        this.pointCloud = null;
        this.animationId = null;
        this.isAnimating = true;
        this.animationSpeed = 1.0;
        this.pointCount = 10000;
        this.pointSize = 0.5;
        this.pointShape = 'sphere';
        this.colorScheme = 'random';
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        this.hoveredPoint = null;
        this.selectedPoint = null;
        this.similarityLines = [];
        this.similarityGroup = null;
        this.frameCount = 0;
        
        // Fireworks and star effects
        this.fireworksParticles = [];
        this.fireworksGroup = null;
        this.twinklingStars = new Map(); // pointIndex -> star data
        this.starGroup = null;
        
        // Selected point movement
        this.selectedPointAnimation = null;
        this.originalPositions = []; // Store original positions for reset
        
        this.init();
        this.setupEventListeners();
        this.animate();
    }
    
    init() {
        // Create scene
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x000000);
        
        // Create camera
        this.camera = new THREE.PerspectiveCamera(
            75, 
            window.innerWidth / window.innerHeight, 
            0.1, 
            1000
        );
        this.camera.position.set(0, 0, 50);
        
        // Create renderer
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        document.getElementById('container').appendChild(this.renderer.domElement);
        
        // Add orbit controls
        this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        this.controls.enableZoom = true;
        this.controls.enablePan = true;
        this.controls.enableRotate = true;
        
        // Add lighting
        this.setupLighting();
        
        // Create group for similarity lines
        this.similarityGroup = new THREE.Group();
        this.scene.add(this.similarityGroup);
        
        // Create groups for effects
        this.fireworksGroup = new THREE.Group();
        this.scene.add(this.fireworksGroup);
        
        this.starGroup = new THREE.Group();
        this.scene.add(this.starGroup);
        
        // Generate word embeddings and create point cloud
        this.generateWordEmbeddings();
        
        // Handle window resize
        window.addEventListener('resize', () => this.onWindowResize());
    }
    
    setupLighting() {
        // Ambient light
        const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
        this.scene.add(ambientLight);
        
        // Directional light
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(1, 1, 1);
        this.scene.add(directionalLight);
        
        // Point light
        const pointLight = new THREE.PointLight(0xffffff, 0.5);
        pointLight.position.set(-10, -10, -10);
        this.scene.add(pointLight);
    }
    
    generateWordEmbeddings() {
        // Generate synthetic word embeddings (3D vectors)
        // In a real application, you would load actual word embeddings here
        this.points = [];
        
        // Sample words for demonstration
        const sampleWords = [
            'hello', 'world', 'computer', 'science', 'artificial', 'intelligence',
            'machine', 'learning', 'deep', 'neural', 'network', 'algorithm',
            'data', 'analysis', 'visualization', 'three', 'dimensional', 'space',
            'vector', 'embedding', 'semantic', 'meaning', 'language', 'processing',
            'natural', 'text', 'word', 'sentence', 'paragraph', 'document',
            'knowledge', 'information', 'database', 'query', 'search', 'index',
            'cluster', 'group', 'category', 'classification', 'prediction',
            'model', 'training', 'validation', 'testing', 'accuracy', 'performance'
        ];
        
        for (let i = 0; i < this.pointCount; i++) {
            // Generate 3D coordinates with some clustering structure
            let x, y, z;
            
            // Create some clusters to make it more interesting
            if (i < this.pointCount * 0.3) {
                // Cluster 1
                x = (Math.random() - 0.5) * 20 + 10;
                y = (Math.random() - 0.5) * 20 + 10;
                z = (Math.random() - 0.5) * 20 + 10;
            } else if (i < this.pointCount * 0.6) {
                // Cluster 2
                x = (Math.random() - 0.5) * 20 - 10;
                y = (Math.random() - 0.5) * 20 - 10;
                z = (Math.random() - 0.5) * 20 - 10;
            } else {
                // Random distribution
                x = (Math.random() - 0.5) * 40;
                y = (Math.random() - 0.5) * 40;
                z = (Math.random() - 0.5) * 40;
            }
            
            // Assign a word to each point (cycling through sample words)
            const word = sampleWords[i % sampleWords.length] + '_' + Math.floor(i / sampleWords.length);
            
            this.points.push({
                position: new THREE.Vector3(x, y, z),
                color: this.getPointColor(i),
                originalIndex: i,
                word: word,
                vector: new THREE.Vector3(x, y, z).normalize()
            });
        }
        
        // Store original positions for animation reset
        this.originalPositions = this.points.map(point => point.position.clone());
        
        this.createPointCloud();
        document.getElementById('loading').style.display = 'none';
    }
    
    getPointColor(index) {
        const point = this.points[index];
        
        switch (this.colorScheme) {
            case 'random':
                return new THREE.Color().setHSL(Math.random(), 0.7, 0.5);
            case 'distance':
                const distance = point?.position.length() || 0;
                return new THREE.Color().setHSL(distance / 50, 0.7, 0.5);
            case 'cluster':
                if (index < this.pointCount * 0.3) return new THREE.Color(0xff0000);
                if (index < this.pointCount * 0.6) return new THREE.Color(0x00ff00);
                return new THREE.Color(0x0000ff);
            case 'rainbow':
                return new THREE.Color().setHSL(index / this.pointCount, 0.7, 0.5);
            case 'category':
                // Color based on semantic category
                if (point?.category) {
                    const categoryColors = {
                        'technology': 0x00ff00,      // Green
                        'science': 0x0080ff,         // Blue
                        'language': 0xff8000,        // Orange
                        'learning': 0xff00ff,        // Magenta
                        'intelligence': 0xffff00,    // Yellow
                        'data': 0x00ffff,            // Cyan
                        'visualization': 0xff0080,   // Pink
                        'space': 0x8000ff,           // Purple
                        'random': 0x808080           // Gray
                    };
                    return new THREE.Color(categoryColors[point.category] || 0xffffff);
                }
                return new THREE.Color(0xffffff);
            default:
                return new THREE.Color(0xffffff);
        }
    }
    
    // Calculate cosine similarity between two vectors
    calculateCosineSimilarity(vec1, vec2) {
        const dotProduct = vec1.dot(vec2);
        const magnitude1 = vec1.length();
        const magnitude2 = vec2.length();
        
        if (magnitude1 === 0 || magnitude2 === 0) return 0;
        return dotProduct / (magnitude1 * magnitude2);
    }
    
    // Enhanced similarity calculation considering both vector similarity and spatial proximity
    calculateEnhancedSimilarity(point1, point2) {
        // Base cosine similarity
        const cosineSim = this.calculateCosineSimilarity(point1.vector, point2.vector);
        
        // Spatial proximity bonus (closer points get higher similarity)
        const spatialDistance = point1.position.distanceTo(point2.position);
        const spatialBonus = Math.max(0, 1 - (spatialDistance / 50)); // Max 50 units
        
        // Category similarity bonus
        let categoryBonus = 0;
        if (point1.category === point2.category && point1.category !== 'random') {
            categoryBonus = 0.3; // Same category gets 30% bonus
        } else if (point1.category !== 'random' && point2.category !== 'random') {
            // Related categories get smaller bonus
            const relatedCategories = {
                'technology': ['science', 'intelligence'],
                'science': ['technology', 'data'],
                'language': ['learning', 'intelligence'],
                'learning': ['language', 'intelligence'],
                'intelligence': ['technology', 'science', 'language', 'learning'],
                'data': ['science', 'visualization'],
                'visualization': ['data', 'space'],
                'space': ['visualization', 'science']
            };
            
            if (relatedCategories[point1.category]?.includes(point2.category) ||
                relatedCategories[point2.category]?.includes(point1.category)) {
                categoryBonus = 0.15; // Related categories get 15% bonus
            }
        }
        
        // Combine all factors
        const enhancedSimilarity = cosineSim + (spatialBonus * 0.2) + categoryBonus;
        
        // Ensure similarity is between 0 and 1
        return Math.max(0, Math.min(1, enhancedSimilarity));
    }
    
    // Find top 10 most similar words based on enhanced similarity
    findTopSimilarWords(selectedIndex, count = 10) {
        const selectedPoint = this.points[selectedIndex];
        if (!selectedPoint) return [];
        
        const similarities = [];
        
        for (let i = 0; i < this.points.length; i++) {
            if (i === selectedIndex) continue; // Skip the selected point
            
            const similarity = this.calculateEnhancedSimilarity(selectedPoint, this.points[i]);
            
            similarities.push({
                index: i,
                similarity: similarity,
                point: this.points[i]
            });
        }
        
        // Sort by similarity (descending) and return top N
        return similarities
            .sort((a, b) => b.similarity - a.similarity)
            .slice(0, count);
    }
    
    // Draw lines connecting similar words
    drawSimilarityLines(selectedIndex, similarPoints) {
        // Clear existing lines
        this.clearSimilarityLines();
        
        if (!similarPoints || similarPoints.length === 0) return;
        
        const selectedPoint = this.points[selectedIndex];
        
        // Get current positions from the point cloud geometry (animated positions)
        const currentPositions = this.pointCloud.geometry.attributes.position.array;
        
        // Draw lines from selected point to each similar point
        similarPoints.forEach((similar, index) => {
            // Use current animated positions instead of original positions
            const selectedPos = new THREE.Vector3(
                currentPositions[selectedIndex * 3],
                currentPositions[selectedIndex * 3 + 1],
                currentPositions[selectedIndex * 3 + 2]
            );
            
            const similarPos = new THREE.Vector3(
                currentPositions[similar.index * 3],
                currentPositions[similar.index * 3 + 1],
                currentPositions[similar.index * 3 + 2]
            );
            
            // Create thin line geometry
            const lineGeometry = new THREE.BufferGeometry().setFromPoints([selectedPos, similarPos]);
            
            // Create thin line material with opacity based on similarity
            const lineMaterial = new THREE.LineBasicMaterial({ 
                color: 0x00ff88, // Slightly cyan-green for better visibility
                transparent: true,
                opacity: 0.4 + (similar.similarity * 0.4), // Higher similarity = higher opacity
                linewidth: 1 // Note: linewidth > 1 doesn't work on most platforms
            });
            
            const line = new THREE.Line(lineGeometry, lineMaterial);
            
            // Store similarity information
            line.userData = {
                similarity: similar.similarity,
                targetIndex: similar.index
            };
            
            this.similarityLines.push(line);
            this.similarityGroup.add(line);
        });
        
        // Highlight similar points
        this.highlightSimilarPoints(similarPoints);
    }
    
    // Update similarity lines to match current animated positions
    updateSimilarityLines() {
        if (this.selectedPoint !== null && this.similarityLines.length > 0) {
            // Redraw lines with current positions
            const similarWords = this.findTopSimilarWords(this.selectedPoint, 10);
            this.drawSimilarityLines(this.selectedPoint, similarWords);
        }
    }
    
    // Add similarity score labels
    addSimilarityLabel(position, similarity, index) {
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.width = 150;
        canvas.height = 65;
        
        // Draw background
        context.fillStyle = 'rgba(0, 0, 0, 0.8)';
        context.fillRect(0, 0, canvas.width, canvas.height);
        
        // Draw border
        context.strokeStyle = '#00ff00';
        context.lineWidth = 2;
        context.strokeRect(0, 0, canvas.width, canvas.height);
        
        // Draw text
        context.fillStyle = '#00ff00';
        context.font = 'bold 12px Arial';
        context.textAlign = 'center';
        
        // Calculate and display thickness
        const baseThickness = 0.05;
        const maxThickness = 0.3;
        const lineThickness = baseThickness + (similarity * (maxThickness - baseThickness));
        const thicknessPercent = Math.round((lineThickness / maxThickness) * 100);
        
        context.fillText(`#${index + 1}`, canvas.width / 2, 18);
        context.fillText(`Similarity: ${similarity.toFixed(3)}`, canvas.width / 2, 35);
        context.fillText(`Thickness: ${thicknessPercent}%`, canvas.width / 2, 52);
        
        // Create texture and sprite
        const texture = new THREE.CanvasTexture(canvas);
        const spriteMaterial = new THREE.SpriteMaterial({ map: texture });
        const sprite = new THREE.Sprite(spriteMaterial);
        
        // Position label above the point
        sprite.position.copy(position);
        sprite.position.y += 2;
        sprite.scale.set(0.7, 0.35, 1);
        
        this.similarityLines.push(sprite);
        this.similarityGroup.add(sprite);
    }
    
    // Highlight similar points
    highlightSimilarPoints(similarPoints) {
        similarPoints.forEach(similar => {
            const index = similar.index;
            const sizes = this.pointCloud.geometry.attributes.size.array;
            const colors = this.pointCloud.geometry.attributes.color.array;
            
            // Make similar points larger
            sizes[index] = this.pointSize * 1.5;
            
            // Color similar points in blue
            colors[index * 3] = 0.0;     // R
            colors[index * 3 + 1] = 0.5; // G
            colors[index * 3 + 2] = 1.0; // B
            
            this.pointCloud.geometry.attributes.size.needsUpdate = true;
            this.pointCloud.geometry.attributes.color.needsUpdate = true;
        });
    }
    
    // Clear all similarity lines and labels
    clearSimilarityLines() {
        this.similarityLines.forEach(line => {
            this.similarityGroup.remove(line);
            if (line.geometry) line.geometry.dispose();
            if (line.material) line.material.dispose();
        });
        this.similarityLines = [];
        
        // Restore original point appearances
        this.restorePointAppearances();
    }
    
    // Restore original point appearances
    restorePointAppearances() {
        if (!this.pointCloud) return;
        
        const sizes = this.pointCloud.geometry.attributes.size.array;
        const colors = this.pointCloud.geometry.attributes.color.array;
        
        for (let i = 0; i < this.points.length; i++) {
            sizes[i] = this.pointSize;
            
            const originalColor = this.getPointColor(i);
            colors[i * 3] = originalColor.r;
            colors[i * 3 + 1] = originalColor.g;
            colors[i * 3 + 2] = originalColor.b;
        }
        
        this.pointCloud.geometry.attributes.size.needsUpdate = true;
        this.pointCloud.geometry.attributes.color.needsUpdate = true;
    }
    
    createPointCloud() {
        // Remove existing point cloud
        if (this.pointCloud) {
            this.scene.remove(this.pointCloud);
        }
        
        const geometry = new THREE.BufferGeometry();
        const positions = [];
        const colors = [];
        const sizes = [];
        
        // Create geometry based on selected shape
        let baseGeometry;
        switch (this.pointShape) {
            case 'sphere':
                baseGeometry = new THREE.SphereGeometry(this.pointSize, 8, 6);
                break;
            case 'cube':
                baseGeometry = new THREE.BoxGeometry(this.pointSize, this.pointSize, this.pointSize);
                break;
            case 'octahedron':
                baseGeometry = new THREE.OctahedronGeometry(this.pointSize);
                break;
            case 'tetrahedron':
                baseGeometry = new THREE.TetrahedronGeometry(this.pointSize);
                break;
            default:
                baseGeometry = new THREE.SphereGeometry(this.pointSize, 8, 6);
        }
        
        // Create instances for each point
        for (let i = 0; i < this.points.length; i++) {
            const point = this.points[i];
            
            // Add position
            positions.push(point.position.x, point.position.y, point.position.z);
            
            // Add color
            colors.push(point.color.r, point.color.g, point.color.b);
            
            // Add size
            sizes.push(this.pointSize);
        }
        
        geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
        geometry.setAttribute('size', new THREE.Float32BufferAttribute(sizes, 1));
        
        // Create material
        const material = new THREE.PointsMaterial({
            size: this.pointSize,
            vertexColors: true,
            transparent: true,
            opacity: 0.8
        });
        
        // Create point cloud
        this.pointCloud = new THREE.Points(geometry, material);
        this.scene.add(this.pointCloud);
        
        // Update display
        document.getElementById('pointCountDisplay').textContent = this.points.length;
    }
    
    updatePointCloud() {
        if (!this.pointCloud) return;
        
        // Update colors
        const colors = this.pointCloud.geometry.attributes.color.array;
        for (let i = 0; i < this.points.length; i++) {
            const color = this.getPointColor(i);
            colors[i * 3] = color.r;
            colors[i * 3 + 1] = color.g;
            colors[i * 3 + 2] = color.b;
        }
        this.pointCloud.geometry.attributes.color.needsUpdate = true;
        
        // Update sizes
        const sizes = this.pointCloud.geometry.attributes.size.array;
        for (let i = 0; i < this.points.length; i++) {
            sizes[i] = this.pointSize;
        }
        this.pointCloud.geometry.attributes.size.needsUpdate = true;
        
        // Update material size
        this.pointCloud.material.size = this.pointSize;
    }
    
    setupEventListeners() {
        // Point shape change
        document.getElementById('pointShape').addEventListener('change', (e) => {
            this.pointShape = e.target.value;
            this.createPointCloud();
        });
        
        // Point size change
        document.getElementById('pointSize').addEventListener('input', (e) => {
            this.pointSize = parseFloat(e.target.value);
            document.getElementById('sizeValue').textContent = this.pointSize.toFixed(1);
            this.updatePointCloud();
        });
        
        // Color scheme change
        document.getElementById('colorScheme').addEventListener('change', (e) => {
            this.colorScheme = e.target.value;
            this.updatePointCloud();
        });
        
        // Animation speed change
        document.getElementById('animationSpeed').addEventListener('input', (e) => {
            this.animationSpeed = parseFloat(e.target.value);
            document.getElementById('speedValue').textContent = this.animationSpeed.toFixed(1);
        });
        
        // Point count change
        document.getElementById('pointCount').addEventListener('input', (e) => {
            this.pointCount = parseInt(e.target.value);
            document.getElementById('countValue').textContent = this.pointCount;
            this.generateWordEmbeddings();
        });
        
        // Reset camera
        document.getElementById('resetCamera').addEventListener('click', () => {
            this.camera.position.set(0, 0, 50);
            this.controls.reset();
        });
        
        // Toggle animation
        document.getElementById('toggleAnimation').addEventListener('click', () => {
            this.isAnimating = !this.isAnimating;
            const button = document.getElementById('toggleAnimation');
            button.textContent = this.isAnimating ? 'Pause Animation' : 'Resume Animation';
        });
        
        // Clear all stars
        document.getElementById('clearAllStars').addEventListener('click', () => {
            this.clearAllTwinklingStars();
        });
        
        // Clear all effects (stars + fireworks + animations)
        document.getElementById('clearAllEffects').addEventListener('click', () => {
            this.clearAllTwinklingStars();
            this.stopSelectedPointAnimation();
            this.clearSimilarityLines();
            // Clear all fireworks particles
            this.fireworksParticles.forEach(particle => {
                this.fireworksGroup.remove(particle.mesh);
                particle.mesh.geometry.dispose();
                particle.mesh.material.dispose();
            });
            this.fireworksParticles = [];
            this.selectedPoint = null;
        });
        
        // Mouse move for hover detection
        this.renderer.domElement.addEventListener('mousemove', (event) => {
            this.handleMouseMove(event);
        });
        
        // Mouse leave to hide tooltip
        this.renderer.domElement.addEventListener('mouseleave', () => {
            this.hideTooltip();
        });
        
        // Click for similarity analysis
        this.renderer.domElement.addEventListener('click', (event) => {
            this.handleClick(event);
        });
    }
    
    handleClick(event) {
        // Calculate mouse position in normalized device coordinates
        this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
        
        // Perform raycasting
        this.raycaster.setFromCamera(this.mouse, this.camera);
        
        if (this.pointCloud) {
            const intersects = this.raycaster.intersectObject(this.pointCloud);
            
            if (intersects.length > 0) {
                const index = intersects[0].index;
                if (index < this.points.length) {
                    this.handlePointClick(index);
                }
            }
        }
    }
    
    // Create fireworks effect at point position
    createFireworksEffect(position) {
        const particleCount = 50;
        const colors = [0xff0000, 0x00ff00, 0x0000ff, 0xffff00, 0xff00ff, 0x00ffff, 0xffffff];
        
        // Create particles
        for (let i = 0; i < particleCount; i++) {
            const particle = {
                position: position.clone(),
                velocity: new THREE.Vector3(
                    (Math.random() - 0.5) * 10,
                    (Math.random() - 0.5) * 10,
                    (Math.random() - 0.5) * 10
                ),
                color: colors[Math.floor(Math.random() * colors.length)],
                life: 1.0,
                decay: 0.02 + Math.random() * 0.02,
                size: 0.2 + Math.random() * 0.3,
                gravity: -0.1
            };
            
            // Create particle geometry
            const geometry = new THREE.SphereGeometry(particle.size, 8, 6);
            const material = new THREE.MeshBasicMaterial({ 
                color: particle.color,
                transparent: true,
                opacity: particle.life
            });
            
            const mesh = new THREE.Mesh(geometry, material);
            mesh.position.copy(particle.position);
            
            particle.mesh = mesh;
            this.fireworksParticles.push(particle);
            this.fireworksGroup.add(mesh);
        }
    }
    
    // Update fireworks particles
    updateFireworks() {
        for (let i = this.fireworksParticles.length - 1; i >= 0; i--) {
            const particle = this.fireworksParticles[i];
            
            // Update position
            particle.position.add(particle.velocity);
            particle.velocity.y += particle.gravity;
            
            // Update life
            particle.life -= particle.decay;
            
            // Update mesh
            particle.mesh.position.copy(particle.position);
            particle.mesh.material.opacity = particle.life;
            
            // Remove dead particles
            if (particle.life <= 0) {
                this.fireworksGroup.remove(particle.mesh);
                particle.mesh.geometry.dispose();
                particle.mesh.material.dispose();
                this.fireworksParticles.splice(i, 1);
            }
        }
    }
    
    // Create twinkling star effect for a point
    createTwinklingStarEffect(pointIndex) {
        if (pointIndex >= this.points.length) return;
        
        const point = this.points[pointIndex];
        const position = point.position.clone();
        
        // Remove existing star for this point
        this.removeTwinklingStar(pointIndex);
        
        // Create star shape
        const starShape = new THREE.Shape();
        const outerRadius = 1.5;
        const innerRadius = 0.7;
        const spikes = 5;
        
        for (let i = 0; i < spikes * 2; i++) {
            const angle = (i / (spikes * 2)) * Math.PI * 2;
            const radius = i % 2 === 0 ? outerRadius : innerRadius;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            
            if (i === 0) starShape.moveTo(x, y);
            else starShape.lineTo(x, y);
        }
        starShape.lineTo(outerRadius, 0);
        
        // Create star geometry and material
        const starGeometry = new THREE.ShapeGeometry(starShape);
        const starMaterial = new THREE.MeshBasicMaterial({
            color: 0xffff00,
            transparent: true,
            opacity: 1.0,
            side: THREE.DoubleSide
        });
        
        const starMesh = new THREE.Mesh(starGeometry, starMaterial);
        starMesh.position.copy(position);
        
        // Create glow effect
        const glowGeometry = new THREE.RingGeometry(1.0, 3.0, 16);
        const glowMaterial = new THREE.MeshBasicMaterial({
            color: 0xffff88,
            transparent: true,
            opacity: 0.3,
            side: THREE.DoubleSide
        });
        
        const glowMesh = new THREE.Mesh(glowGeometry, glowMaterial);
        glowMesh.position.copy(position);
        
        // Create star group
        const starGroup = new THREE.Group();
        starGroup.add(starMesh);
        starGroup.add(glowMesh);
        starGroup.position.copy(position);
        
        // Store star data
        const starData = {
            group: starGroup,
            star: starMesh,
            glow: glowMesh,
            time: 0,
            baseOpacity: 1.0,
            glowBaseOpacity: 0.3,
            rotationSpeed: 0.02 + Math.random() * 0.02
        };
        
        this.twinklingStars.set(pointIndex, starData);
        this.starGroup.add(starGroup);
    }
    
    // Update twinkling stars
    updateTwinklingStars() {
        const time = Date.now() * 0.001;
        
        this.twinklingStars.forEach((starData, pointIndex) => {
            starData.time += 0.05;
            
            // Twinkling effect
            const twinkle = Math.sin(starData.time * 3) * 0.5 + 0.5;
            const pulse = Math.sin(starData.time) * 0.3 + 0.7;
            
            starData.star.material.opacity = starData.baseOpacity * twinkle * pulse;
            starData.glow.material.opacity = starData.glowBaseOpacity * pulse;
            
            // Rotation
            starData.group.rotation.z += starData.rotationSpeed;
            
            // Scale pulsing
            const scale = 1.0 + Math.sin(starData.time * 2) * 0.2;
            starData.group.scale.setScalar(scale);
            
            // Face camera
            starData.group.lookAt(this.camera.position);
        });
    }
    
    // Remove twinkling star for a specific point
    removeTwinklingStar(pointIndex) {
        if (this.twinklingStars.has(pointIndex)) {
            const starData = this.twinklingStars.get(pointIndex);
            this.starGroup.remove(starData.group);
            
            // Dispose of materials and geometries
            starData.star.geometry.dispose();
            starData.star.material.dispose();
            starData.glow.geometry.dispose();
            starData.glow.material.dispose();
            
            this.twinklingStars.delete(pointIndex);
        }
    }
    
    // Clear all twinkling stars
    clearAllTwinklingStars() {
        this.twinklingStars.forEach((starData, pointIndex) => {
            this.removeTwinklingStar(pointIndex);
        });
    }
    
    // Start 3D movement animation for selected point
    startSelectedPointAnimation(pointIndex) {
        if (pointIndex >= this.points.length) return;
        
        const point = this.points[pointIndex];
        const originalPos = this.originalPositions[pointIndex].clone();
        
        // Generate random direction for linear movement
        const direction = new THREE.Vector3(
            (Math.random() - 0.5) * 2,
            (Math.random() - 0.5) * 2,
            (Math.random() - 0.5) * 2
        ).normalize();
        
        this.selectedPointAnimation = {
            pointIndex: pointIndex,
            originalPosition: originalPos,
            direction: direction, // Movement direction vector
            time: 0,
            distance: 8, // Maximum distance from original position
            speed: 0.8, // Animation speed
            isActive: true
        };
    }
    
    // Stop and reset selected point animation
    stopSelectedPointAnimation() {
        if (this.selectedPointAnimation) {
            const pointIndex = this.selectedPointAnimation.pointIndex;
            
            // Reset point to original position
            if (pointIndex < this.points.length && pointIndex < this.originalPositions.length) {
                this.points[pointIndex].position.copy(this.originalPositions[pointIndex]);
                
                // Update point cloud geometry
                if (this.pointCloud) {
                    const positions = this.pointCloud.geometry.attributes.position.array;
                    const originalPos = this.originalPositions[pointIndex];
                    positions[pointIndex * 3] = originalPos.x;
                    positions[pointIndex * 3 + 1] = originalPos.y;
                    positions[pointIndex * 3 + 2] = originalPos.z;
                    this.pointCloud.geometry.attributes.position.needsUpdate = true;
                }
            }
            
            this.selectedPointAnimation = null;
        }
    }
    
    // Update selected point animation
    updateSelectedPointAnimation() {
        if (!this.selectedPointAnimation || !this.selectedPointAnimation.isActive) return;
        
        const anim = this.selectedPointAnimation;
        const pointIndex = anim.pointIndex;
        
        if (pointIndex >= this.points.length || !this.pointCloud) return;
        
        // Update animation time
        anim.time += 0.016 * anim.speed; // ~60fps
        
        // Calculate new position using linear back-and-forth motion
        const originalPos = anim.originalPosition;
        const time = anim.time;
        
        // Use sine wave for smooth back-and-forth motion along the direction vector
        const offset = Math.sin(time) * anim.distance;
        
        // Calculate new position along the direction vector
        const x = originalPos.x + anim.direction.x * offset;
        const y = originalPos.y + anim.direction.y * offset;
        const z = originalPos.z + anim.direction.z * offset;
        
        // Update point position
        this.points[pointIndex].position.set(x, y, z);
        
        // Update point cloud geometry
        const positions = this.pointCloud.geometry.attributes.position.array;
        positions[pointIndex * 3] = x;
        positions[pointIndex * 3 + 1] = y;
        positions[pointIndex * 3 + 2] = z;
        this.pointCloud.geometry.attributes.position.needsUpdate = true;
    }
    
    // Update similarity lines to follow animated point
    updateSimilarityLinesForAnimation() {
        if (this.selectedPoint !== null && this.similarityLines.length > 0 && this.selectedPointAnimation) {
            // Get current animated position
            const selectedPos = this.points[this.selectedPoint].position.clone();
            
            // Get current positions from point cloud for similar points
            const currentPositions = this.pointCloud.geometry.attributes.position.array;
            
            // Find similar points again to maintain connections
            const similarWords = this.findTopSimilarWords(this.selectedPoint, 10);
            
            // Update each similarity line
            this.similarityLines.forEach((line, index) => {
                if (index < similarWords.length) {
                    const similar = similarWords[index];
                    const similarPos = new THREE.Vector3(
                        currentPositions[similar.index * 3],
                        currentPositions[similar.index * 3 + 1],
                        currentPositions[similar.index * 3 + 2]
                    );
                    
                    // Update line geometry
                    const positions = line.geometry.attributes.position.array;
                    // Start point (selected/animated point)
                    positions[0] = selectedPos.x;
                    positions[1] = selectedPos.y;
                    positions[2] = selectedPos.z;
                    // End point (similar point)
                    positions[3] = similarPos.x;
                    positions[4] = similarPos.y;
                    positions[5] = similarPos.z;
                    
                    line.geometry.attributes.position.needsUpdate = true;
                }
            });
        }
    }
    
    handlePointClick(index) {
        // Clear previous selection
        if (this.selectedPoint !== null) {
            this.clearSimilarityLines();
            // Stop previous point animation
            this.stopSelectedPointAnimation();
        }
        
        // Set new selection
        this.selectedPoint = index;
        
        // Start 3D movement animation for selected point
        this.startSelectedPointAnimation(index);
        
        // Find similar words
        const similarWords = this.findTopSimilarWords(index, 10);
        
        // Draw similarity lines
        this.drawSimilarityLines(index, similarWords);
        
        // Skip showing info panel - just enjoy the effects!
        // this.showSimilarityInfo(index, similarWords);
        
        // Highlight selected point
        this.highlightSelectedPoint(index);
    }
    
    highlightSelectedPoint(index) {
        if (!this.pointCloud || index >= this.points.length) return;
        
        // Make selected point larger and red
        const sizes = this.pointCloud.geometry.attributes.size.array;
        const colors = this.pointCloud.geometry.attributes.color.array;
        
        sizes[index] = this.pointSize * 2.5;
        colors[index * 3] = 1.0;     // R
        colors[index * 3 + 1] = 0.0; // G
        colors[index * 3 + 2] = 0.0; // B
        
        this.pointCloud.geometry.attributes.size.needsUpdate = true;
        this.pointCloud.geometry.attributes.color.needsUpdate = true;
    }
    
    showSimilarityInfo(selectedIndex, similarWords) {
        // Remove existing info panel
        this.hideSimilarityInfo();
        
        const selectedPoint = this.points[selectedIndex];
        const infoPanel = document.createElement('div');
        infoPanel.id = 'similarity-info';
        infoPanel.style.cssText = `
            position: absolute;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: rgba(0, 0, 0, 0.9);
            color: white;
            padding: 20px;
            border-radius: 10px;
            z-index: 10000;
            border: 2px solid #00ff00;
            box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
            max-width: 400px;
            text-align: center;
        `;
        
        let content = `<h3>Selected Word: ${selectedPoint.word}</h3>`;
        content += `<h4>Top 10 Most Similar Words:</h4>`;
        content += `<div style="max-height: 200px; overflow-y: auto;">`;
        
        similarWords.forEach((similar, index) => {
            content += `<div style="margin: 5px 0; padding: 5px; background: rgba(0, 255, 0, 0.2); border-radius: 3px;">
                #${index + 1}: ${similar.point.word} (Similarity: ${similar.similarity.toFixed(4)})
            </div>`;
        });
        
        content += `</div>`;
        
        infoPanel.innerHTML = content;
        document.body.appendChild(infoPanel);
        
        // Clear button functionality moved to control panel buttons
    }
    
    hideSimilarityInfo() {
        const infoPanel = document.getElementById('similarity-info');
        if (infoPanel) {
            infoPanel.remove();
        }
    }
    
    handleMouseMove(event) {
        // Calculate mouse position in normalized device coordinates
        this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
        
        // Perform raycasting
        this.raycaster.setFromCamera(this.mouse, this.camera);
        
        if (this.pointCloud) {
            const intersects = this.raycaster.intersectObject(this.pointCloud);
            
            if (intersects.length > 0) {
                const index = intersects[0].index;
                if (index < this.points.length) {
                    const point = this.points[index];
                    if (point.word && this.hoveredPoint !== index) {
                        this.hoveredPoint = index;
                        this.showTooltip(event.clientX, event.clientY, point.word);
                        
                        // Highlight the hovered point (only if not selected)
                        if (this.selectedPoint !== index) {
                            this.highlightPoint(index);
                        }
                    }
                }
            } else {
                if (this.hoveredPoint !== null) {
                    this.hoveredPoint = null;
                    this.hideTooltip();
                    
                    // Only unhighlight if not selected
                    if (this.selectedPoint !== this.hoveredPoint) {
                        this.unhighlightPoint();
                    }
                }
            }
        }
    }
    
    showTooltip(x, y, word) {
        // Remove existing tooltip
        this.hideTooltip();
        
        // Create new tooltip
        const tooltip = document.createElement('div');
        tooltip.id = 'word-tooltip';
        tooltip.style.cssText = `
            position: absolute;
            background: rgba(0, 0, 0, 0.9);
            color: white;
            padding: 8px 12px;
            border-radius: 6px;
            font-size: 14px;
            font-weight: bold;
            pointer-events: none;
            z-index: 10000;
            border: 2px solid #4CAF50;
            box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
            max-width: 200px;
            word-wrap: break-word;
        `;
        tooltip.textContent = word;
        
        // Position tooltip near mouse but ensure it's visible
        let tooltipX = x + 15;
        let tooltipY = y - 15;
        
        // Adjust if tooltip would go off-screen
        if (tooltipX + 200 > window.innerWidth) {
            tooltipX = x - 215;
        }
        if (tooltipY < 0) {
            tooltipY = y + 15;
        }
        
        tooltip.style.left = tooltipX + 'px';
        tooltip.style.top = tooltipY + 'px';
        
        document.body.appendChild(tooltip);
    }
    
    hideTooltip() {
        const tooltip = document.getElementById('word-tooltip');
        if (tooltip) {
            tooltip.remove();
        }
    }
    
    highlightPoint(index) {
        if (!this.pointCloud || index >= this.points.length) return;
        
        // Increase size of hovered point
        const sizes = this.pointCloud.geometry.attributes.size.array;
        sizes[index] = this.pointSize * 2;
        this.pointCloud.geometry.attributes.size.needsUpdate = true;
        
        // Change color to bright yellow
        const colors = this.pointCloud.geometry.attributes.color.array;
        colors[index * 3] = 1.0;     // R
        colors[index * 3 + 1] = 1.0; // G
        colors[index * 3 + 2] = 0.0; // B
        this.pointCloud.geometry.attributes.color.needsUpdate = true;
    }
    
    unhighlightPoint() {
        if (!this.pointCloud) return;
        
        // Restore original sizes and colors
        const sizes = this.pointCloud.geometry.attributes.size.array;
        const colors = this.pointCloud.geometry.attributes.color.array;
        
        for (let i = 0; i < this.points.length; i++) {
            sizes[i] = this.pointSize;
            
            const originalColor = this.getPointColor(i);
            colors[i * 3] = originalColor.r;
            colors[i * 3 + 1] = originalColor.g;
            colors[i * 3 + 2] = originalColor.b;
        }
        
        this.pointCloud.geometry.attributes.size.needsUpdate = true;
        this.pointCloud.geometry.attributes.color.needsUpdate = true;
    }
    
    animate() {
        this.animationId = requestAnimationFrame(() => this.animate());
        
        if (this.isAnimating && this.pointCloud) {
            // Rotate the entire point cloud slowly
            this.pointCloud.rotation.y += 0.001 * this.animationSpeed;
            this.pointCloud.rotation.x += 0.0005 * this.animationSpeed;
            
            // Add some wave-like motion to individual points
            const positions = this.pointCloud.geometry.attributes.position.array;
            const time = Date.now() * 0.001 * this.animationSpeed;
            
            for (let i = 0; i < this.points.length; i++) {
                const originalPos = this.points[i].position;
                const offset = Math.sin(time + i * 0.1) * 0.5;
                
                positions[i * 3] = originalPos.x + offset;
                positions[i * 3 + 1] = originalPos.y + offset;
                positions[i * 3 + 2] = originalPos.z + offset;
            }
            
            this.pointCloud.geometry.attributes.position.needsUpdate = true;
        }
        
        // Update controls
        this.controls.update();
        
        // Update visual effects
        this.updateFireworks();
        this.updateTwinklingStars();
        this.updateSelectedPointAnimation();
        this.updateSimilarityLinesForAnimation();
        
        // Update info display
        this.updateInfo();
        
        // Render
        this.renderer.render(this.scene, this.camera);
    }
    
    updateInfo() {
        // Update FPS
        const fps = Math.round(1000 / (performance.now() - (this.lastTime || performance.now())));
        document.getElementById('fps').textContent = fps;
        this.lastTime = performance.now();
        
        // Update camera position
        const pos = this.camera.position;
        document.getElementById('cameraPos').textContent = 
            `${pos.x.toFixed(1)}, ${pos.y.toFixed(1)}, ${pos.z.toFixed(1)}`;
    }
    
    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.controls.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }
}

// Initialize the visualizer when the page loads
window.addEventListener('load', () => {
    new WordEmbeddingVisualizer();
});
