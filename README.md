# 🎮 Minecraft 3D Snake Game

A Minecraft-style 3D snake game developed with Three.js, featuring complete audio systems and stunning visual effects.

## ✨ Game Features

### 🎨 Visual Design
- **Minecraft Style**: Pixelated block design creating classic Minecraft visual effects
- **3D Rendering**: Real 3D game world using Three.js
- **Dynamic Lighting**: Shadow effects and dynamic lighting system
- **Decorative Environment**: Randomly generated trees and terrain decorations

### 🎵 Audio System
- **Movement Sound**: Audio feedback when snake moves
- **Eating Sound**: Sound sequence when eating food
- **Level Up Sound**: Sound sequence when leveling up
- **Game Over**: Sound sequence on failure
- **Volume Control**: Adjustable volume slider
- **Audio Toggle**: One-click sound on/off

### 🎯 Game Mechanics
- **3D Movement**: Snake can move in 3D space
- **Collision Detection**: Precise boundary and self-collision detection
- **Level System**: Level up every 5 foods eaten
- **Difficulty Scaling**: Game speed increases with levels
- **Score System**: Real-time display of score, length, and level

## 🕹️ Controls

### Basic Controls
- **WASD** or **Arrow Keys**: Control snake movement direction
- **Space**: Pause/resume game
- **R**: Restart game
- **U**: Shoot bullets

### Audio Controls
- **Audio Button**: Click to toggle sound on/off
- **Volume Slider**: Drag to adjust volume (0-100%)

## 🚀 Quick Start

1. **Play Online**: Open `index.html` directly in browser
2. **Local Server**: Use local server for best experience

### Local Server Options

```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000

# Node.js (requires http-server)
npx http-server

# PHP
php -S localhost:8000
```

Then visit `http://localhost:8000`

## 📁 File Structure

```
minecraft-3d-snake-game/
├── index.html          # Main HTML file
├── game.js            # Core game logic
├── audio.js           # Audio management system
├── README.md          # Documentation
└── assets/            # Assets folder (optional)
```

## 🛠️ Technology Stack

- **Three.js**: 3D graphics rendering engine
- **Web Audio API**: Sound effects system
- **HTML5 Canvas**: Game canvas
- **CSS3**: User interface styling
- **Vanilla JavaScript**: Game logic

## 📊 Current Configuration

- **World Size**: 50x50 blocks
- **Camera Angle**: Top-down view (0, 35, 60)
- **Field of View**: 50° natural perspective
- **Fog Effect**: Disabled (clear vision)
- **Lighting**: Optimized low-intensity lighting

## 🎮 Gameplay

1. **Start Game**: Game starts automatically when page loads
2. **Control Snake**: Use WASD or arrow keys to control the green block snake
3. **Eat Food**: Move snake to touch orange rotating cube food
4. **Avoid Collisions**: Don't hit walls or snake body
5. **Level Up**: Every 5 foods eaten increases level and speed
6. **High Score**: Make snake longer for higher scores

## ⚙️ Game Configuration

Adjustable parameters in game code:

```javascript
// World size
this.worldSize = { x: 50, y: 15, z: 50 };

// Initial game speed
this.gameSpeed = 200;

// Minimum game speed
this.gameSpeed = Math.max(100, this.gameSpeed - 20);

// Scoring
this.score += 10; // 10 points per food
```

## 🌟 Future Plans

- [ ] Additional game modes (time mode, survival mode, etc.)
- [ ] Power-up system (speed boost, slow down, wall pass, etc.)
- [ ] Multiplayer support
- [ ] Richer terrain and obstacles
- [ ] Custom skins and textures
- [ ] Leaderboard system

## 🤝 Contributing

Issues and Pull Requests are welcome to improve this game!

## 📄 License

MIT License - see LICENSE file for details

## 🙏 Acknowledgments

- Three.js team for excellent 3D rendering engine
- Minecraft game for visual design inspiration
- Open source community for various resources and tools

---

**Enjoy the game!🎉**