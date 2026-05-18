import { Entity } from './Entity.js';
import { Bullet } from './Bullet.js';

export class Player extends Entity {
    constructor(gameWidth, gameHeight) {
        super(gameWidth / 2 - 20, gameHeight - 60, 40, 40, '#00ff00', 0);
        this.gameWidth = gameWidth;
        this.gameHeight = gameHeight;
        
        this.maxHp = 3;
        this.hp = this.maxHp;
        this.hasShield = false;
        this.invincibleTimer = 0;
        this.invincibleDuration = 1500;
        
        this.damage = 1;
        this.fireRate = 500;
        this.bulletSpeed = 0.5;
        this.bulletCount = 1;
        this.bulletSize = 1;
        this.piercing = 0;
        
        this.lastShotTime = 0;
        this.bullets = [];
    }

    update(deltaTime, inputX, time) {
        if (this.invincibleTimer > 0) {
            this.invincibleTimer -= deltaTime;
        }
        
        if (inputX !== null) {
            this.x = inputX - this.width / 2;
        }

        if (this.x < 0) this.x = 0;
        if (this.x > this.gameWidth - this.width) this.x = this.gameWidth - this.width;

        if (time - this.lastShotTime > this.fireRate) {
            this.shoot(time);
        }
    }

    takeDamage() {
        if (this.invincibleTimer > 0) return false;
        
        if (this.hasShield) {
            this.hasShield = false;
            this.invincibleTimer = this.invincibleDuration;
            return false;
        }
        
        this.hp -= 1;
        this.invincibleTimer = this.invincibleDuration;
        return this.hp <= 0;
    }

    applyShield() {
        this.hasShield = true;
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
                // Increase bullet size when damage increases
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
                this.damage += 2; // Giant bullets also deal more damage
                break;
        }
    }

    draw(ctx) {
        if (this.invincibleTimer > 0 && Math.floor(this.invincibleTimer / 100) % 2 === 0) {
            ctx.globalAlpha = 0.4;
        }

        const centerX = this.x + this.width / 2;
        const centerY = this.y + this.height / 2;

        if (this.hasShield) {
            ctx.strokeStyle = 'rgba(0, 150, 255, 0.6)';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(centerX, centerY, 25, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = 'rgba(0, 150, 255, 0.1)';
            ctx.fill();
        }

        ctx.fillStyle = '#FFDAB9';
        ctx.beginPath();
        ctx.arc(centerX, centerY, 12, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#228B22';
        ctx.beginPath();
        ctx.arc(centerX, centerY, 12, Math.PI, 0);
        ctx.fill();

        ctx.strokeStyle = '#DAA520';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(centerX - 20, centerY - 10);
        ctx.quadraticCurveTo(centerX, centerY - 25, centerX + 20, centerY - 10);
        ctx.stroke();

        ctx.strokeStyle = '#F0F0F0';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(centerX - 20, centerY - 10);
        ctx.lineTo(centerX + 20, centerY - 10);
        ctx.stroke();

        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(centerX, centerY - 10);
        ctx.lineTo(centerX, centerY - 25);
        ctx.stroke();

        ctx.globalAlpha = 1.0;
    }
}
