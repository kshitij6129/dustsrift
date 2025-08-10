// Physics utility functions for the game
class Physics {
    static distance(obj1, obj2) {
        const dx = obj1.x - obj2.x;
        const dy = obj1.y - obj2.y;
        return Math.sqrt(dx * dx + dy * dy);
    }

    static circleCollision(obj1, obj2) {
        return this.distance(obj1, obj2) < (obj1.radius + obj2.radius);
    }

    static wrapPosition(obj, canvas) {
        if (obj.x < -obj.radius) {
            obj.x = canvas.width + obj.radius;
        } else if (obj.x > canvas.width + obj.radius) {
            obj.x = -obj.radius;
        }

        if (obj.y < -obj.radius) {
            obj.y = canvas.height + obj.radius;
        } else if (obj.y > canvas.height + obj.radius) {
            obj.y = -obj.radius;
        }
    }

    static applyDrift(obj, friction = 0.98) {
        obj.vx *= friction;
        obj.vy *= friction;
        obj.x += obj.vx;
        obj.y += obj.vy;
    }

    static randomFloat(min, max) {
        return Math.random() * (max - min) + min;
    }

    static randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    static angleBetween(x1, y1, x2, y2) {
        return Math.atan2(y2 - y1, x2 - x1);
    }

    static normalizeAngle(angle) {
        while (angle < 0) angle += Math.PI * 2;
        while (angle >= Math.PI * 2) angle -= Math.PI * 2;
        return angle;
    }
}
