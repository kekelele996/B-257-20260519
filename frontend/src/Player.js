import { Entity } from './Entity.js';
import { Bullet } from './Bullet.js';

export class Player extends Entity {
    constructor(gameWidth, gameHeight) {
        super(gameWidth / 2 - 20, gameHeight - 60, 40, 40, '#00ff00', 0);
        this.gameWidth = gameWidth;
        this.gameHeight = gameHeight;
        
        // Stats
        this.maxHp = 3;
        this.hp = 3;
        this.hasShield = false;
        this.invincible = false;
        this.invincibleTimer = 0;
        this.invincibleDuration = 1500;
        
        this.damage = 1;
        this.fireRate = 500; // ms between shots
        this.bulletSpeed = 0.5; // pixels per ms
        this.bulletCount = 1;
        this.bulletSize = 1; // Multiplier
        this.piercing = 0;
        
        this.lastShotTime = 0;
        this.bullets = [];
    }

    update(deltaTime, inputX, time) {
        // Movement: Follow inputX (mouse/touch) or stay put if no input
        if (inputX !== null) {
            this.x = inputX - this.width / 2;
        }

        // Clamp to screen
        if (this.x < 0) this.x = 0;
        if (this.x > this.gameWidth - this.width) this.x = this.gameWidth - this.width;

        // Update invincibility timer
        if (this.invincible) {
            this.invincibleTimer -= deltaTime;
            if (this.invincibleTimer <= 0) {
                this.invincible = false;
            }
        }

        // Shooting
        if (time - this.lastShotTime > this.fireRate) {
            this.shoot(time);
        }
    }

    takeDamage() {
        if (this.invincible) return false;
        
        if (this.hasShield) {
            this.hasShield = false;
            this.invincible = true;
            this.invincibleTimer = this.invincibleDuration;
            return false;
        }
        
        this.hp--;
        this.invincible = true;
        this.invincibleTimer = this.invincibleDuration;
        
        if (this.hp <= 0) {
            return true;
        }
        return false;
    }

    shoot(time) {
        this.lastShotTime = time;
        
        const startX = this.x + this.width / 2;
        const spacing = 10;
        const totalWidth = (this.bulletCount - 1) * spacing;
        let currentX = startX - totalWidth / 2;

        const bWidth = 5 * this.bulletSize;
        const bHeight = 15 * this.bulletSize;

        for (let i = 0; i < this.bulletCount; i++) {
            const b = new Bullet(currentX - bWidth / 2, this.y, bWidth, bHeight, this.damage, this.bulletSpeed, '#ffff00', this.piercing);
            this.bullets.push(b);
            currentX += spacing;
        }
    }

    applyBuff(buffType, value) {
        switch(buffType) {
            case 'DAMAGE':
                this.damage += value;
                this.bulletSize += 0.1 * value;
                break;
            case 'FIRE_RATE':
                this.fireRate = Math.max(50, this.fireRate - value);
                break;
            case 'MULTISHOT':
                this.bulletCount += value;
                break;
            case 'BULLET_SPEED':
                this.bulletSpeed += value;
                break;
            case 'GIANT':
                this.bulletSize += 0.5;
                this.damage += 2;
                break;
            case 'SHIELD':
                this.hasShield = true;
                break;
        }
    }

    draw(ctx) {
        if (this.invincible && Math.floor(Date.now() / 100) % 2 === 0) {
            return;
        }

        const centerX = this.x + this.width / 2;
        const centerY = this.y + this.height / 2;

        if (this.hasShield) {
            ctx.strokeStyle = '#00ffff';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(centerX, centerY, 25, 0, Math.PI * 2);
            ctx.stroke();
            
            ctx.fillStyle = 'rgba(0, 255, 255, 0.2)';
            ctx.beginPath();
            ctx.arc(centerX, centerY, 25, 0, Math.PI * 2);
            ctx.fill();
        }

        // 1. Head (Peach color)
        ctx.fillStyle = '#FFDAB9';
        ctx.beginPath();
        ctx.arc(centerX, centerY, 12, 0, Math.PI * 2);
        ctx.fill();

        // 2. Hat (Green Link style)
        ctx.fillStyle = '#228B22';
        ctx.beginPath();
        ctx.arc(centerX, centerY, 12, Math.PI, 0);
        ctx.fill();

        // 3. Bow (Golden, held in front/above)
        ctx.strokeStyle = '#DAA520';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(centerX - 20, centerY - 10);
        ctx.quadraticCurveTo(centerX, centerY - 25, centerX + 20, centerY - 10);
        ctx.stroke();

        // 4. Bowstring
        ctx.strokeStyle = '#F0F0F0';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(centerX - 20, centerY - 10);
        ctx.lineTo(centerX + 20, centerY - 10);
        ctx.stroke();

        // 5. Arrow (Ready to fire)
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(centerX, centerY - 10);
        ctx.lineTo(centerX, centerY - 25);
        ctx.stroke();
    }
}
