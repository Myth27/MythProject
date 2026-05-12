class Mecha {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.type = type;
        this.width = 60;
        this.height = 80;
        this.maxHealth = 100;
        this.health = 100;
        this.speed = 4;
        this.facing = type === 'player1' ? 'right' : 'left';
        
        this.isAttacking = false;
        this.isDefending = false;
        this.attackCooldown = 0;
        this.defendDuration = 0;
        this.attackDuration = 0;
        this.isHit = false;
        this.hitTimer = 0;
        
        this.animationFrame = 0;
        this.animationTimer = 0;
        this.floatOffset = 0;
        
        this.attackRange = 70;
        this.attackDamage = 15;
        this.attackDurationMax = 0.3;
        this.attackCooldownMax = 1.5;
        this.defendDurationMax = 1.0;
        
        this.colors = type === 'player1' 
            ? { primary: '#ff6b35', secondary: '#ffc107', accent: '#ff4444', dark: '#8b2500' }
            : { primary: '#00d4ff', secondary: '#ffffff', accent: '#00ffff', dark: '#0066cc' };
    }
    
    move(direction) {
        if (this.isDefending) return;
        
        const newX = this.x + direction * this.speed;
        
        if (newX >= 30 && newX <= 870 - this.width) {
            this.x = newX;
        }
        
        if (direction !== 0) {
            this.facing = direction > 0 ? 'right' : 'left';
        }
        
        this.animationTimer += 0.15;
        if (this.animationTimer >= 1) {
            this.animationTimer = 0;
            this.animationFrame = (this.animationFrame + 1) % 4;
        }
    }
    
    attack() {
        if (this.attackCooldown > 0 || this.isAttacking || this.isDefending) return false;
        
        this.isAttacking = true;
        this.attackDuration = this.attackDurationMax;
        return true;
    }
    
    defend(isDefending) {
        if (this.isAttacking) return;
        
        if (isDefending) {
            if (!this.isDefending && this.defendDuration < this.defendDurationMax) {
                this.isDefending = true;
            }
        } else {
            this.isDefending = false;
            this.defendDuration = 0;
        }
    }
    
    takeDamage(amount) {
        let actualDamage = amount;
        
        if (this.isDefending) {
            actualDamage = Math.floor(amount * 0.3);
            this.defendDuration -= 0.3;
            if (this.defendDuration <= 0) {
                this.isDefending = false;
                this.defendDuration = 0;
            }
        }
        
        this.health = Math.max(0, this.health - actualDamage);
        this.isHit = true;
        this.hitTimer = 0.2;
        
        return actualDamage;
    }
    
    checkAttackHit(target) {
        if (!this.isAttacking || this.attackDuration < this.attackDurationMax - 0.1) return false;
        
        const attackX = this.facing === 'right' 
            ? this.x + this.width 
            : this.x - this.attackRange;
        
        const attackBox = {
            x: attackX,
            y: this.y + 10,
            width: this.attackRange,
            height: this.height - 20
        };
        
        const targetBox = {
            x: target.x,
            y: target.y,
            width: target.width,
            height: target.height
        };
        
        return this.checkCollision(attackBox, targetBox);
    }
    
    checkCollision(rect1, rect2) {
        return rect1.x < rect2.x + rect2.width &&
               rect1.x + rect1.width > rect2.x &&
               rect1.y < rect2.y + rect2.height &&
               rect1.y + rect1.height > rect2.y;
    }
    
    update(deltaTime) {
        this.floatOffset = Math.sin(Date.now() * 0.003) * 3;
        
        if (this.attackCooldown > 0) {
            this.attackCooldown -= deltaTime;
        }
        
        if (this.attackDuration > 0) {
            this.attackDuration -= deltaTime;
            if (this.attackDuration <= 0) {
                this.isAttacking = false;
                this.attackCooldown = this.attackCooldownMax;
            }
        }
        
        if (this.isDefending) {
            this.defendDuration += deltaTime;
        }
        
        if (this.hitTimer > 0) {
            this.hitTimer -= deltaTime;
            if (this.hitTimer <= 0) {
                this.isHit = false;
            }
        }
    }
    
    reset(x, y) {
        this.x = x;
        this.y = y;
        this.health = this.maxHealth;
        this.isAttacking = false;
        this.isDefending = false;
        this.attackCooldown = 0;
        this.defendDuration = 0;
        this.attackDuration = 0;
        this.isHit = false;
        this.hitTimer = 0;
        this.facing = this.type === 'player1' ? 'right' : 'left';
    }
}
