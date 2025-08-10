// Starfield background with parallax effect
class Starfield {
    constructor(canvas) {
        this.canvas = canvas;
        this.layers = [];
        this.createStars();
    }

    createStars() {
        // Create multiple layers for parallax effect with colors
        const layerConfigs = [
            { count: 150, speed: 0.1, size: 1, alpha: 0.3, color: '#ffffff' },
            { count: 100, speed: 0.3, size: 1.5, alpha: 0.5, color: '#ccddff' },
            { count: 50, speed: 0.5, size: 2, alpha: 0.8, color: '#aaccff' },
            { count: 30, speed: 0.7, size: 2.5, alpha: 0.6, color: '#ffccaa' },
            { count: 20, speed: 0.9, size: 3, alpha: 0.4, color: '#ccffcc' }
        ];

        layerConfigs.forEach(config => {
            const stars = [];
            for (let i = 0; i < config.count; i++) {
                stars.push({
                    x: Math.random() * this.canvas.width,
                    y: Math.random() * this.canvas.height,
                    size: config.size + Math.random(),
                    alpha: config.alpha + Math.random() * 0.2,
                    twinkle: Math.random() * Math.PI * 2,
                    color: config.color
                });
            }
            this.layers.push({
                stars: stars,
                speed: config.speed
            });
        });
    }

    update(shipVx, shipVy) {
        this.layers.forEach(layer => {
            layer.stars.forEach(star => {
                // Move stars based on ship velocity for parallax
                star.x -= shipVx * layer.speed;
                star.y -= shipVy * layer.speed;

                // Wrap stars around screen
                if (star.x < 0) star.x = this.canvas.width;
                if (star.x > this.canvas.width) star.x = 0;
                if (star.y < 0) star.y = this.canvas.height;
                if (star.y > this.canvas.height) star.y = 0;

                // Update twinkle effect
                star.twinkle += 0.05;
            });
        });
    }

    draw(ctx) {
        this.layers.forEach(layer => {
            layer.stars.forEach(star => {
                ctx.save();
                const twinkleAlpha = star.alpha + Math.sin(star.twinkle) * 0.3;
                ctx.globalAlpha = Math.max(0.1, twinkleAlpha);
                
                // Add glow effect for larger stars
                if (star.size > 2) {
                    ctx.shadowColor = star.color;
                    ctx.shadowBlur = star.size * 2;
                }
                
                ctx.fillStyle = star.color;
                ctx.beginPath();
                ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            });
        });
    }
}
