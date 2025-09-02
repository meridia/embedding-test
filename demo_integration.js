// Demo: How to integrate real word embeddings
// This file shows how to modify the main script to use actual word embedding data

class RealWordEmbeddingVisualizer extends WordEmbeddingVisualizer {
    constructor() {
        super();
        this.wordEmbeddings = new Map(); // word -> vector mapping
        this.words = []; // list of words for display
    }
    
    // Override the synthetic generation with real data loading
    async generateWordEmbeddings() {
        try {
            // Example 1: Load from JSON file
            await this.loadEmbeddingsFromJSON('embeddings.json');
            
            // Example 2: Load from CSV file
            // await this.loadEmbeddingsFromCSV('embeddings.csv');
            
            // Example 3: Load from API
            // await this.loadEmbeddingsFromAPI('https://api.example.com/embeddings');
            
            this.createPointCloud();
            document.getElementById('loading').style.display = 'none';
            
        } catch (error) {
            console.error('Failed to load embeddings:', error);
            document.getElementById('loading').textContent = 'Failed to load embeddings';
        }
    }
    
    // Load embeddings from JSON file
    async loadEmbeddingsFromJSON(filename) {
        const response = await fetch(filename);
        const data = await response.json();
        
        this.points = [];
        this.words = [];
        
        // Assuming JSON format: { "word": [x, y, z], ... }
        Object.entries(data).forEach(([word, vector], index) => {
            if (index >= this.pointCount) return; // Limit to requested count
            
            this.words.push(word);
            this.wordEmbeddings.set(word, vector);
            
            this.points.push({
                position: new THREE.Vector3(vector[0], vector[1], vector[2]),
                color: this.getPointColor(index),
                originalIndex: index,
                word: word
            });
        });
    }
    
    // Load embeddings from CSV file
    async loadEmbeddingsFromCSV(filename) {
        const response = await fetch(filename);
        const csvText = await response.text();
        const lines = csvText.split('\n').filter(line => line.trim());
        
        this.points = [];
        this.words = [];
        
        // Skip header if present
        const startIndex = lines[0].includes('word') ? 1 : 0;
        
        for (let i = startIndex; i < Math.min(lines.length, this.pointCount + startIndex); i++) {
            const parts = lines[i].split(',').map(p => p.trim());
            if (parts.length < 4) continue; // word, x, y, z
            
            const word = parts[0];
            const x = parseFloat(parts[1]);
            const y = parseFloat(parts[2]);
            const z = parseFloat(parts[3]);
            
            if (isNaN(x) || isNaN(y) || isNaN(z)) continue;
            
            this.words.push(word);
            this.wordEmbeddings.set(word, [x, y, z]);
            
            this.points.push({
                position: new THREE.Vector3(x, y, z),
                color: this.getPointColor(i - startIndex),
                originalIndex: i - startIndex,
                word: word
            });
        }
    }
    
    // Load embeddings from API
    async loadEmbeddingsFromAPI(url) {
        const response = await fetch(url);
        const data = await response.json();
        
        // Assuming API returns array of { word: "...", embedding: [x, y, z] }
        this.points = [];
        this.words = [];
        
        data.slice(0, this.pointCount).forEach((item, index) => {
            this.words.push(item.word);
            this.wordEmbeddings.set(item.word, item.embedding);
            
            this.points.push({
                position: new THREE.Vector3(
                    item.embedding[0], 
                    item.embedding[1], 
                    item.embedding[2]
                ),
                color: this.getPointColor(index),
                originalIndex: index,
                word: item.word
            });
        });
    }
    
    // Enhanced color scheme for semantic similarity
    getPointColor(index) {
        if (this.colorScheme === 'semantic' && this.points[index]?.word) {
            // Color based on word characteristics (example: word length)
            const word = this.points[index].word;
            const length = word.length;
            return new THREE.Color().setHSL(length / 20, 0.7, 0.5);
        }
        
        // Fall back to parent color schemes
        return super.getPointColor(index);
    }
    
    // Add word labels on hover
    setupEventListeners() {
        super.setupEventListeners();
        
        // Add hover effect for word labels
        this.renderer.domElement.addEventListener('mousemove', (event) => {
            this.handleMouseMove(event);
        });
    }
    
    handleMouseMove(event) {
        // Convert mouse position to normalized device coordinates
        const mouse = new THREE.Vector2();
        mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
        
        // Raycasting to find hovered points
        const raycaster = new THREE.Raycaster();
        raycaster.setFromCamera(mouse, this.camera);
        
        if (this.pointCloud) {
            const intersects = raycaster.intersectObject(this.pointCloud);
            
            if (intersects.length > 0) {
                const index = intersects[0].index;
                if (index < this.points.length && this.points[index].word) {
                    // Show tooltip with word
                    this.showTooltip(event.clientX, event.clientY, this.points[index].word);
                }
            } else {
                this.hideTooltip();
            }
        }
    }
    
    showTooltip(x, y, word) {
        // Create or update tooltip
        let tooltip = document.getElementById('word-tooltip');
        if (!tooltip) {
            tooltip = document.createElement('div');
            tooltip.id = 'word-tooltip';
            tooltip.style.cssText = `
                position: absolute;
                background: rgba(0, 0, 0, 0.8);
                color: white;
                padding: 5px 10px;
                border-radius: 5px;
                font-size: 14px;
                pointer-events: none;
                z-index: 1000;
            `;
            document.body.appendChild(tooltip);
        }
        
        tooltip.textContent = word;
        tooltip.style.left = (x + 10) + 'px';
        tooltip.style.top = (y - 10) + 'px';
        tooltip.style.display = 'block';
    }
    
    hideTooltip() {
        const tooltip = document.getElementById('word-tooltip');
        if (tooltip) {
            tooltip.style.display = 'none';
        }
    }
}

// Example usage:
// const visualizer = new RealWordEmbeddingVisualizer();

// Example JSON format (embeddings.json):
/*
{
    "hello": [0.1, 0.2, 0.3],
    "world": [0.4, 0.5, 0.6],
    "example": [0.7, 0.8, 0.9]
}
*/

// Example CSV format (embeddings.csv):
/*
word,x,y,z
hello,0.1,0.2,0.3
world,0.4,0.5,0.6
example,0.7,0.8,0.9
*/
