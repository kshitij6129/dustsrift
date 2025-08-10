// Asteroid system with object pooling
class AsteroidSystem {
    constructor(canvas) {
        this.canvas = canvas;
        this.asteroids = [];
        this.pool = [];
        this.maxAsteroids = 15;
        this.spawnTimer = 0;
        this.spawnInterval = 120; // frames
        
        // Enhanced asteroid types with more variety
        this.types = {
            large: { 
                radius: 35, 
                speed: 1, 
                points: 8, 
                health: 3,
                color: '#8B4513',
                glowColor: '#CD853F',
                strokeColor: '#A0522D',
                type: 'rocky'
            },
            medium: { 
                radius: 25, 
                speed: 2, 
                points: 6, 
                health: 2,
                color: '#696969',
                glowColor: '#A9A9A9',
                strokeColor: '#778899',
                type: 'metallic'
            },
            small: { 
                radius: 15, 
                speed: 3, 
                points: 5, 
                health: 1,
                color: '#2F4F4F',
                glowColor: '#708090',
                strokeColor: '#4682B4',
                type: 'ice'
            },
            crystal: {
                radius: 20,
                speed: 2.5,
                points: 6,
                health: 1,
                color: '#9932CC',
                glowColor: '#DA70D6',
                strokeColor: '#8A2BE2',
                type: 'crystal'
            },
            volcanic: {
                radius: 30,
                speed: 1.5,
                points: 7,
                health: 2,
                color: '#DC143C',
                glowColor: '#FF6347',
                strokeColor: '#B22222',
                type: 'volcanic'
            }
        };
    }

    createAsteroid(type, x, y, vx, vy) {
        let asteroid;
        
        // Try to get from pool
        if (this.pool.length > 0) {
            asteroid = this.pool.pop();
        } else {
            asteroid = {};
        }

        // Initialize asteroid
        const config = this.types[type];
        asteroid.type = type;
        asteroid.x = x;
        asteroid.y = y;
        asteroid.vx = vx;
        asteroid.vy = vy;
        asteroid.radius = config.radius + Physics.randomFloat(-5, 5);
        asteroid.angle = Physics.randomFloat(0, Math.PI * 2);
        asteroid.rotationSpeed = Physics.randomFloat(-0.02, 0.02);
        asteroid.health = config.health;
        asteroid.active = true;
        asteroid.color = config.color;
        asteroid.glowColor = config.glowColor;
        asteroid.strokeColor = config.strokeColor;
        asteroid.materialType = config.type;
        asteroid.pulsePhase = Math.random() * Math.PI * 2;
        asteroid.glowIntensity = 1.0;

        // Generate random polygon shape
        asteroid.points = [];
        const numPoints = config.points;
        for (let i = 0; i < numPoints; i++) {
            const angle = (i / numPoints) * Math.PI * 2;
            const variance = Physics.randomFloat(0.7, 1.3);
            asteroid.points.push({
                x: Math.cos(angle) * asteroid.radius * variance,
                y: Math.sin(angle) * asteroid.radius * variance
            });
        }

        return asteroid;
    }

    spawnAsteroid(playerX, playerY) {
        if (this.asteroids.length >= this.maxAsteroids) return;

        // Choose random type based on weighted probability
        const rand = Math.random();
        let type;
        if (rand < 0.25) type = 'large';
        else if (rand < 0.45) type = 'medium';
        else if (rand < 0.65) type = 'small';
        else if (rand < 0.8) type = 'crystal';
        else type = 'volcanic';

        // Spawn at edge of screen, away from player
        let x, y;
        const edge = Math.floor(Math.random() * 4);
        const minDistance = 100;

        do {
            switch (edge) {
                case 0: // Top
                    x = Physics.randomFloat(0, this.canvas.width);
                    y = -50;
                    break;
                case 1: // Right
                    x = this.canvas.width + 50;
                    y = Physics.randomFloat(0, this.canvas.height);
                    break;
                case 2: // Bottom
                    x = Physics.randomFloat(0, this.canvas.width);
                    y = this.canvas.height + 50;
                    break;
                case 3: // Left
                    x = -50;
                    y = Physics.randomFloat(0, this.canvas.height);
                    break;
            }
        } while (Physics.distance({ x, y }, { x: playerX, y: playerY }) < minDistance);

        // Random velocity towards screen
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;
        const angle = Physics.angleBetween(x, y, centerX, centerY);
        const speed = this.types[type].speed;
        
        const vx = Math.cos(angle) * speed + Physics.randomFloat(-0.5, 0.5);
        const vy = Math.sin(angle) * speed + Physics.randomFloat(-0.5, 0.5);

        const asteroid = this.createAsteroid(type, x, y, vx, vy);
        this.asteroids.push(asteroid);
    }

    update(playerX, playerY) {
        // Update spawn timer
        this.spawnTimer++;
        if (this.spawnTimer >= this.spawnInterval) {
            this.spawnAsteroid(playerX, playerY);
            this.spawnTimer = 0;
        }

        // Update asteroids
        for (let i = this.asteroids.length - 1; i >= 0; i--) {
            const asteroid = this.asteroids[i];
            
            if (!asteroid.active) continue;

            // Apply movement
            Physics.applyDrift(asteroid, 1.0); // No friction for asteroids
            Physics.wrapPosition(asteroid, this.canvas);
            
            // Rotate asteroid
            asteroid.angle += asteroid.rotationSpeed;
            asteroid.pulsePhase += 0.02;
            
            // Update glow intensity based on material type
            if (asteroid.materialType === 'crystal') {
                asteroid.glowIntensity = 0.8 + Math.sin(asteroid.pulsePhase * 2) * 0.4;
            } else if (asteroid.materialType === 'volcanic') {
                asteroid.glowIntensity = 0.6 + Math.sin(asteroid.pulsePhase * 3) * 0.5;
            } else {
                asteroid.glowIntensity = 0.3 + Math.sin(asteroid.pulsePhase) * 0.2;
            }

            // Remove asteroids that are too far from player
            const distanceToPlayer = Physics.distance(asteroid, { x: playerX, y: playerY });
            if (distanceToPlayer > 1000) {
                this.removeAsteroid(i);
            }
        }
    }

    removeAsteroid(index) {
        const asteroid = this.asteroids[index];
        asteroid.active = false;
        this.pool.push(asteroid);
        this.asteroids.splice(index, 1);
    }

    checkCollision(ship) {
        for (let i = 0; i < this.asteroids.length; i++) {
            const asteroid = this.asteroids[i];
            if (asteroid.active && Physics.circleCollision(ship, asteroid)) {
                return true;
            }
        }
        return false;
    }

    draw(ctx) {
        this.asteroids.forEach(asteroid => {
            if (!asteroid.active) return;

            ctx.save();
            ctx.translate(asteroid.x, asteroid.y);
            ctx.rotate(asteroid.angle);

            // Enhanced pulsing glow effect based on material
            ctx.shadowColor = asteroid.glowColor;
            ctx.shadowBlur = 12 * asteroid.glowIntensity;

            // Draw asteroid with enhanced visuals
            ctx.strokeStyle = asteroid.strokeColor;
            ctx.fillStyle = asteroid.color;
            ctx.lineWidth = 2.5;
            
            ctx.beginPath();
            asteroid.points.forEach((point, index) => {
                if (index === 0) {
                    ctx.moveTo(point.x, point.y);
                } else {
                    ctx.lineTo(point.x, point.y);
                }
            });
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Material-specific visual effects
            this.drawMaterialEffects(ctx, asteroid);

            // Add animated core glow for special types
            if (asteroid.materialType === 'crystal' || asteroid.materialType === 'volcanic') {
                ctx.shadowBlur = 15 * asteroid.glowIntensity;
                ctx.fillStyle = asteroid.glowColor;
                ctx.globalAlpha = 0.3 + asteroid.glowIntensity * 0.2;
                ctx.beginPath();
                ctx.arc(0, 0, asteroid.radius * 0.3, 0, Math.PI * 2);
                ctx.fill();
                ctx.globalAlpha = 1;
            }

            ctx.restore();
        });
    }

    drawMaterialEffects(ctx, asteroid) {
        ctx.shadowBlur = 6;
        
        switch (asteroid.materialType) {
            case 'rocky':
                // Rocky surface texture
                ctx.fillStyle = '#654321';
                ctx.globalAlpha = 0.6;
                for (let i = 0; i < 4; i++) {
                    const spotX = (Math.cos(i) + Math.sin(asteroid.pulsePhase + i)) * asteroid.radius * 0.2;
                    const spotY = (Math.sin(i) + Math.cos(asteroid.pulsePhase + i)) * asteroid.radius * 0.2;
                    ctx.beginPath();
                    ctx.arc(spotX, spotY, 2 + Math.sin(asteroid.pulsePhase) * 0.5, 0, Math.PI * 2);
                    ctx.fill();
                }
                ctx.globalAlpha = 1;
                break;

            case 'metallic':
                // Metallic surface with animated lines
                ctx.strokeStyle = '#B0C4DE';
                ctx.lineWidth = 1 + Math.sin(asteroid.pulsePhase) * 0.3;
                ctx.globalAlpha = 0.8;
                ctx.beginPath();
                ctx.moveTo(-asteroid.radius * 0.4, 0);
                ctx.lineTo(asteroid.radius * 0.4, 0);
                ctx.moveTo(0, -asteroid.radius * 0.4);
                ctx.lineTo(0, asteroid.radius * 0.4);
                ctx.stroke();
                
                // Add diagonal lines
                ctx.beginPath();
                ctx.moveTo(-asteroid.radius * 0.3, -asteroid.radius * 0.3);
                ctx.lineTo(asteroid.radius * 0.3, asteroid.radius * 0.3);
                ctx.moveTo(asteroid.radius * 0.3, -asteroid.radius * 0.3);
                ctx.lineTo(-asteroid.radius * 0.3, asteroid.radius * 0.3);
                ctx.stroke();
                ctx.globalAlpha = 1;
                break;

            case 'ice':
                // Ice crystal patterns
                ctx.strokeStyle = '#87CEEB';
                ctx.lineWidth = 1;
                ctx.globalAlpha = 0.7 + Math.sin(asteroid.pulsePhase * 2) * 0.2;
                for (let i = 0; i < 6; i++) {
                    const angle = (i / 6) * Math.PI * 2;
                    ctx.beginPath();
                    ctx.moveTo(0, 0);
                    ctx.lineTo(
                        Math.cos(angle) * asteroid.radius * 0.5,
                        Math.sin(angle) * asteroid.radius * 0.5
                    );
                    ctx.stroke();
                }
                ctx.globalAlpha = 1;
                break;

            case 'crystal':
                // Prismatic crystal effects
                ctx.strokeStyle = asteroid.glowColor;
                ctx.lineWidth = 1.5;
                ctx.globalAlpha = asteroid.glowIntensity * 0.8;
                for (let i = 0; i < asteroid.points.length; i++) {
                    const point = asteroid.points[i];
                    ctx.beginPath();
                    ctx.moveTo(0, 0);
                    ctx.lineTo(point.x * 0.6, point.y * 0.6);
                    ctx.stroke();
                }
                
                // Add sparkle effects
                for (let i = 0; i < 3; i++) {
                    const sparkleX = Math.cos(asteroid.pulsePhase + i) * asteroid.radius * 0.3;
                    const sparkleY = Math.sin(asteroid.pulsePhase + i) * asteroid.radius * 0.3;
                    ctx.fillStyle = '#FFFFFF';
                    ctx.globalAlpha = Math.sin(asteroid.pulsePhase * 3 + i) * 0.5 + 0.5;
                    ctx.beginPath();
                    ctx.arc(sparkleX, sparkleY, 1, 0, Math.PI * 2);
                    ctx.fill();
                }
                ctx.globalAlpha = 1;
                break;

            case 'volcanic':
                // Lava veins and heat effects
                ctx.strokeStyle = '#FF4500';
                ctx.lineWidth = 2;
                ctx.globalAlpha = asteroid.glowIntensity * 0.9;
                
                // Lava cracks
                for (let i = 0; i < 3; i++) {
                    const startAngle = (i / 3) * Math.PI * 2;
                    const endAngle = startAngle + Math.PI * 0.3;
                    ctx.beginPath();
                    ctx.moveTo(
                        Math.cos(startAngle) * asteroid.radius * 0.2,
                        Math.sin(startAngle) * asteroid.radius * 0.2
                    );
                    ctx.lineTo(
                        Math.cos(endAngle) * asteroid.radius * 0.8,
                        Math.sin(endAngle) * asteroid.radius * 0.8
                    );
                    ctx.stroke();
                }
                
                // Hot spots
                ctx.fillStyle = '#FFFF00';
                for (let i = 0; i < 2; i++) {
                    const hotX = Math.cos(asteroid.pulsePhase + i * 2) * asteroid.radius * 0.2;
                    const hotY = Math.sin(asteroid.pulsePhase + i * 2) * asteroid.radius * 0.2;
                    ctx.globalAlpha = Math.sin(asteroid.pulsePhase * 4 + i) * 0.3 + 0.2;
                    ctx.beginPath();
                    ctx.arc(hotX, hotY, 3, 0, Math.PI * 2);
                    ctx.fill();
                }
                ctx.globalAlpha = 1;
                break;
        }
    }

    reset() {
        // Move all asteroids to pool
        this.asteroids.forEach(asteroid => {
            asteroid.active = false;
            this.pool.push(asteroid);
        });
        this.asteroids = [];
        this.spawnTimer = 0;
    }
}
