// Player ship class with drift physics
class Ship {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.vx = 0;
        this.vy = 0;
        this.angle = 0;
        this.radius = 12;
        this.thrustPower = 0.3;
        this.rotationSpeed = 0.08;
        this.friction = 0.985;
        this.maxSpeed = 8;
        
        // Single player color theming
        this.colors = this.getPlayerColors();
        
        // Thrust effect
        this.thrusting = false;
        this.thrustParticles = [];
        
        // Visual enhancements
        this.shieldGlow = 0;
        this.engineHeat = 0;
        this.detailPhase = 0;
        
        this.alive = true;
    }

    getPlayerColors() {
        // Only single player color scheme
        return {
            primary: '#00aaff',
            secondary: '#0088cc',
            thrust: '#00ddff',
            glow: 'rgba(0, 170, 255, 0.3)'
        };
    }

    update(input, canvas) {
        // Handle rotation
        if (input.left) {
            this.angle -= this.rotationSpeed;
        }
        if (input.right) {
            this.angle += this.rotationSpeed;
        }

        // Handle thrust
        this.thrusting = false;
        if (input.up) {
            this.vx += Math.cos(this.angle) * this.thrustPower;
            this.vy += Math.sin(this.angle) * this.thrustPower;
            this.thrusting = true;
            this.createThrustParticles();
        }
        if (input.down) {
            this.vx -= Math.cos(this.angle) * this.thrustPower * 0.5;
            this.vy -= Math.sin(this.angle) * this.thrustPower * 0.5;
        }

        // Limit maximum speed
        const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
        if (speed > this.maxSpeed) {
            this.vx = (this.vx / speed) * this.maxSpeed;
            this.vy = (this.vy / speed) * this.maxSpeed;
        }

        // Apply physics
        Physics.applyDrift(this, this.friction);
        Physics.wrapPosition(this, canvas);

        // Update thrust particles
        this.updateThrustParticles();
        
        // Update visual effects
        this.updateVisualEffects();
    }

    createThrustParticles() {
        for (let i = 0; i < 3; i++) {
            const particle = {
                x: this.x - Math.cos(this.angle) * this.radius,
                y: this.y - Math.sin(this.angle) * this.radius,
                vx: -Math.cos(this.angle) * Physics.randomFloat(2, 4) + Physics.randomFloat(-1, 1),
                vy: -Math.sin(this.angle) * Physics.randomFloat(2, 4) + Physics.randomFloat(-1, 1),
                life: 1.0,
                decay: Physics.randomFloat(0.05, 0.1)
            };
            this.thrustParticles.push(particle);
        }
    }

    updateThrustParticles() {
        for (let i = this.thrustParticles.length - 1; i >= 0; i--) {
            const particle = this.thrustParticles[i];
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.life -= particle.decay;
            
            if (particle.life <= 0) {
                this.thrustParticles.splice(i, 1);
            }
        }
    }

    updateVisualEffects() {
        // Update animation phases
        this.detailPhase += 0.1;
        
        // Update engine heat based on thrusting
        if (this.thrusting) {
            this.engineHeat = Math.min(1.0, this.engineHeat + 0.1);
        } else {
            this.engineHeat = Math.max(0, this.engineHeat - 0.05);
        }
        
        // Update shield glow based on speed
        const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
        this.shieldGlow = Math.min(1.0, speed / this.maxSpeed);
    }

    draw(ctx) {
        ctx.save();
        
        // Draw enhanced thrust particles
        this.thrustParticles.forEach(particle => {
            ctx.save();
            ctx.globalAlpha = particle.life;
            
            // Create gradient for particles with player colors
            const gradient = ctx.createRadialGradient(particle.x, particle.y, 0, particle.x, particle.y, 4);
            gradient.addColorStop(0, this.colors.thrust);
            gradient.addColorStop(0.5, this.colors.primary);
            gradient.addColorStop(1, this.colors.secondary);
            
            ctx.fillStyle = gradient;
            ctx.shadowColor = this.colors.primary;
            ctx.shadowBlur = 6;
            ctx.beginPath();
            ctx.arc(particle.x, particle.y, 3 * particle.life, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });

        // Draw ship with enhanced details
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);
        
        // Dynamic shield effect with player colors
        if (this.shieldGlow > 0.2) {
            const glowAlpha = this.shieldGlow;
            ctx.shadowColor = this.colors.primary.replace('#', 'rgba(') + `, ${glowAlpha})`.replace('rgba(', '').replace(')', ', ' + glowAlpha + ')');
            ctx.shadowBlur = 20 * this.shieldGlow;
            ctx.strokeStyle = this.colors.glow;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(0, 0, this.radius + 8, 0, Math.PI * 2);
            ctx.stroke();
        }
        
        // Enhanced ship glow with player colors
        ctx.shadowColor = this.colors.primary;
        ctx.shadowBlur = 15 + Math.sin(this.detailPhase) * 3;
        
        // Ship main body (more detailed) with player colors
        ctx.strokeStyle = this.colors.primary;
        ctx.fillStyle = this.colors.secondary;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(this.radius, 0);
        ctx.lineTo(-this.radius * 0.7, -this.radius * 0.6);
        ctx.lineTo(-this.radius * 0.4, -this.radius * 0.2);
        ctx.lineTo(-this.radius * 0.4, this.radius * 0.2);
        ctx.lineTo(-this.radius * 0.7, this.radius * 0.6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Enhanced wings with detail using player colors
        ctx.fillStyle = this.colors.secondary;
        ctx.strokeStyle = this.colors.primary;
        ctx.lineWidth = 1.8;
        
        // Left wing with internal structure
        ctx.beginPath();
        ctx.moveTo(-this.radius * 0.2, -this.radius * 0.3);
        ctx.lineTo(-this.radius * 0.8, -this.radius * 0.9);
        ctx.lineTo(-this.radius * 0.95, -this.radius * 0.75);
        ctx.lineTo(-this.radius * 0.9, -this.radius * 0.7);
        ctx.lineTo(-this.radius * 0.4, -this.radius * 0.2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        
        // Left wing details
        ctx.strokeStyle = '#0066CC';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-this.radius * 0.3, -this.radius * 0.25);
        ctx.lineTo(-this.radius * 0.7, -this.radius * 0.8);
        ctx.stroke();
        
        // Right wing with internal structure
        ctx.strokeStyle = '#0099FF';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-this.radius * 0.2, this.radius * 0.3);
        ctx.lineTo(-this.radius * 0.8, this.radius * 0.9);
        ctx.lineTo(-this.radius * 0.95, this.radius * 0.75);
        ctx.lineTo(-this.radius * 0.9, this.radius * 0.7);
        ctx.lineTo(-this.radius * 0.4, this.radius * 0.2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        
        // Right wing details
        ctx.strokeStyle = '#0066CC';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-this.radius * 0.3, this.radius * 0.25);
        ctx.lineTo(-this.radius * 0.7, this.radius * 0.8);
        ctx.stroke();

        // Animated cockpit with pulse effect
        const cockpitGlow = 0.7 + Math.sin(this.detailPhase * 2) * 0.3;
        ctx.fillStyle = `rgba(0, 255, 255, ${cockpitGlow})`;
        ctx.shadowColor = '#00FFFF';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(this.radius * 0.2, 0, 4 + Math.sin(this.detailPhase) * 0.5, 0, Math.PI * 2);
        ctx.fill();
        
        // Cockpit reflection
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.beginPath();
        ctx.arc(this.radius * 0.25, -1, 1.5, 0, Math.PI * 2);
        ctx.fill();

        // Enhanced engine effects
        if (this.thrusting || this.engineHeat > 0) {
            const heatIntensity = Math.max(this.engineHeat, this.thrusting ? 1 : 0);
            ctx.fillStyle = `rgba(255, ${102 * (1 - heatIntensity * 0.5)}, 0, ${heatIntensity})`;
            ctx.shadowColor = '#FF4400';
            ctx.shadowBlur = 15 * heatIntensity;
            
            // Main engine glow
            ctx.beginPath();
            ctx.arc(-this.radius * 0.5, 0, 4 * heatIntensity, 0, Math.PI * 2);
            ctx.fill();
            
            // Secondary engine vents
            ctx.fillStyle = `rgba(255, 200, 0, ${heatIntensity * 0.8})`;
            ctx.beginPath();
            ctx.arc(-this.radius * 0.45, -this.radius * 0.15, 2 * heatIntensity, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(-this.radius * 0.45, this.radius * 0.15, 2 * heatIntensity, 0, Math.PI * 2);
            ctx.fill();
        }

        // Enhanced detail lines with animation
        ctx.strokeStyle = `rgba(0, 119, 204, ${0.8 + Math.sin(this.detailPhase * 0.5) * 0.2})`;
        ctx.lineWidth = 1.2;
        ctx.shadowBlur = 4;
        ctx.beginPath();
        
        // Main body lines
        ctx.moveTo(this.radius * 0.6, 0);
        ctx.lineTo(-this.radius * 0.1, 0);
        ctx.moveTo(this.radius * 0.4, -this.radius * 0.08);
        ctx.lineTo(-this.radius * 0.15, -this.radius * 0.08);
        ctx.moveTo(this.radius * 0.4, this.radius * 0.08);
        ctx.lineTo(-this.radius * 0.15, this.radius * 0.08);
        
        // Hull panels
        ctx.moveTo(this.radius * 0.3, -this.radius * 0.15);
        ctx.lineTo(this.radius * 0.8, -this.radius * 0.05);
        ctx.moveTo(this.radius * 0.3, this.radius * 0.15);
        ctx.lineTo(this.radius * 0.8, this.radius * 0.05);
        
        ctx.stroke();
        
        // Navigation lights
        const navLightPhase = Math.sin(this.detailPhase * 3);
        if (navLightPhase > 0) {
            ctx.fillStyle = `rgba(255, 0, 0, ${navLightPhase})`;
            ctx.shadowColor = '#FF0000';
            ctx.shadowBlur = 6;
            ctx.beginPath();
            ctx.arc(-this.radius * 0.8, -this.radius * 0.8, 1.5, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.fillStyle = `rgba(0, 255, 0, ${navLightPhase})`;
            ctx.shadowColor = '#00FF00';
            ctx.beginPath();
            ctx.arc(-this.radius * 0.8, this.radius * 0.8, 1.5, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.restore();
    }

    reset(x, y) {
        this.x = x;
        this.y = y;
        this.vx = 0;
        this.vy = 0;
        this.angle = 0;
        this.thrustParticles = [];
        this.shieldGlow = 0;
        this.engineHeat = 0;
        this.detailPhase = 0;
        this.alive = true;
    }
}
