# Word Embedding 3D Visualization

A Three.js-based interactive 3D visualization tool for word embeddings, featuring a point cloud representation with 10,000 points and comprehensive customization options.

## Features

### 🎯 Core Visualization
- **10,000 Point Cloud**: Synthetic word embeddings displayed as 3D points
- **Interactive 3D View**: Mouse-controlled camera with zoom, pan, and rotation
- **Real-time Animation**: Smooth point cloud rotation and wave-like motion
- **Responsive Design**: Adapts to window resizing

### 🎨 Customization Options
- **Point Shapes**: Choose from Sphere, Cube, Octahedron, or Tetrahedron
- **Point Sizes**: Adjustable from 0.1 to 2.0 units
- **Color Schemes**:
  - Random: Each point gets a random color
  - Distance-based: Color based on distance from origin
  - Cluster-based: Different colors for different clusters
  - Rainbow: Smooth color gradient across all points
- **Animation Speed**: Control from 0x (paused) to 2x speed
- **Point Count**: Adjustable from 1,000 to 10,000 points

### 🖱️ Interactive Controls
- **Mouse Controls**:
  - Left click + drag: Rotate view
  - Right click + drag: Pan view
  - Scroll wheel: Zoom in/out
- **Camera Reset**: Return to default viewing position
- **Animation Toggle**: Pause/resume point cloud animation

### 📊 Information Display
- Real-time FPS counter
- Current point count
- Camera position coordinates
- Loading status

## Getting Started

### Prerequisites
- Modern web browser with WebGL support
- No additional software installation required

### Running the Application
1. **Download Files**: Ensure you have all three files in the same directory:
   - `index.html`
   - `script.js`
   - `README.md`

2. **Open in Browser**: Double-click `index.html` or open it in your preferred web browser

3. **Wait for Loading**: The application will generate 10,000 synthetic word embeddings and display them

### Using the Controls

#### Left Panel - Point Controls
- **Point Shape**: Change the geometric shape of each point
- **Point Size**: Adjust the size of all points using the slider
- **Color Scheme**: Select different coloring strategies
- **Animation Speed**: Control how fast the points move
- **Reset Camera**: Return to the default viewing angle
- **Toggle Animation**: Pause or resume the animation
- **Points to Show**: Reduce the number of points for better performance

#### Mouse Navigation
- **Rotate**: Click and drag to rotate the view around the point cloud
- **Zoom**: Use the mouse wheel to zoom in and out
- **Pan**: Right-click and drag to move the view

## Technical Details

### Architecture
- **Frontend**: Pure HTML5, CSS3, and JavaScript
- **3D Graphics**: Three.js library for WebGL rendering
- **Controls**: OrbitControls for intuitive camera manipulation
- **Performance**: Optimized for smooth 60 FPS rendering

### Word Embedding Generation
The application currently generates synthetic 3D word embeddings with clustering:
- **Cluster 1** (30% of points): Centered around (10, 10, 10)
- **Cluster 2** (30% of points): Centered around (-10, -10, -10)
- **Random Distribution** (40% of points): Spread across the entire space

### Performance Optimization
- Efficient buffer geometry for large point counts
- Adaptive rendering based on animation state
- Optimized color and size updates

## Customization

### Adding Real Word Embeddings
To use actual word embeddings instead of synthetic data:

1. **Prepare Data**: Convert your word embeddings to 3D coordinates
2. **Modify `generateWordEmbeddings()`**: Replace the synthetic generation with your data loading logic
3. **Adjust Clustering**: Modify the clustering logic to match your embedding structure

### Styling Changes
- **Colors**: Modify the `getPointColor()` method for custom color schemes
- **Animations**: Adjust the `animate()` method for different motion patterns
- **UI**: Customize the CSS in `index.html` for different visual themes

## Browser Compatibility

- ✅ Chrome 60+
- ✅ Firefox 55+
- ✅ Safari 12+
- ✅ Edge 79+
- ❌ Internet Explorer (no WebGL support)

## Performance Tips

- **High Point Counts**: Reduce the number of points if experiencing lag
- **Animation**: Pause animation for better performance on slower devices
- **Browser**: Use Chrome or Firefox for optimal WebGL performance
- **Hardware**: Ensure your graphics card supports WebGL 2.0

## Troubleshooting

### Common Issues
1. **Black Screen**: Check if WebGL is enabled in your browser
2. **Low FPS**: Reduce point count or pause animation
3. **Controls Not Working**: Ensure the page is fully loaded
4. **No Points Visible**: Check browser console for JavaScript errors

### WebGL Support Check
Visit [get.webgl.org](https://get.webgl.org) to verify your browser supports WebGL.

## Future Enhancements

- **Real-time Data Loading**: Support for dynamic word embedding updates
- **Advanced Clustering**: K-means and hierarchical clustering algorithms
- **Export Options**: Save visualizations as images or 3D models
- **Touch Support**: Mobile-friendly gesture controls
- **Performance Metrics**: Detailed rendering statistics and optimization suggestions

## License

This project is open source and available under the MIT License.

## Contributing

Feel free to submit issues, feature requests, or pull requests to improve the visualization tool.

---

**Enjoy exploring your word embeddings in 3D space!** 🚀
