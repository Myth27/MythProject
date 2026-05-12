class Renderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.canvas.width = 900;
        this.canvas.height = 600;
        this.ctx.imageSmoothingEnabled = false;
        
        this.particles = [];
        this.backgroundElements = this.generateBackground();
    }
    
    generateBackground() {
        const elements = [];
        
        for (let i = 0; i < 50; i++) {
            elements.push({
                x: Math.random() * 900,
                y: Math.random() * 350,
                size: Math.random() * 2 + 1,
                speed: Math.random() * 0.5 + 0.2,
                alpha: Math.random() * 0.5 + 0.2
            });
        }
        
        return elements;
    }
    
    clear() {
        this.ctx.fillStyle = '#1a1a2e';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }
    
    drawBackground() {
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        gradient.addColorStop(0, '#0a0a1a');
        gradient.addColorStop(0.5, '#1a1a2e');
        gradient.addColorStop(1, '#16213e');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.backgroundElements.forEach(el => {
            el.y += el.speed;
            if (el.y > 350) {
                el.y = 0;
                el.x = Math.random() * 900;
            }
            
            this.ctx.fillStyle = `rgba(57, 255, 20, ${el.alpha})`;
            this.ctx.fillRect(Math.floor(el.x), Math.floor(el.y), el.size, el.size);
        });
        
        this.ctx.fillStyle = '#0f0f1a';
        this.ctx.fillRect(0, 480, 900, 120);
        
        this.ctx.fillStyle = '#252540';
        for (let i = 0; i < 10; i++) {
            const x = i * 100;
            const h = 30 + Math.sin(i * 0.8) * 15;
            this.ctx.fillRect(x, 480 - h, 80, h);
            this.ctx.fillStyle = '#1a1a30';
            this.ctx.fillRect(x + 5, 480 - h + 5, 70, h - 10);
            this.ctx.fillStyle = '#252540';
        }
        
        this.ctx.strokeStyle = '#39ff14';
        this.ctx.lineWidth = 2;
        this.ctx.strokeRect(25, 475, 850, 110);
        
        this.ctx.strokeStyle = '#333355';
        this.ctx.lineWidth = 1;
        for (let x = 30; x < 870; x += 20) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 480);
            this.ctx.lineTo(x, 590);
            this.ctx.stroke();
        }
        for (let y = 490; y < 590; y += 20) {
            this.ctx.beginPath();
            this.ctx.moveTo(30, y);
            this.ctx.lineTo(870, y);
            this.ctx.stroke();
        }
        
        this.ctx.fillStyle = '#39ff1433';
        this.ctx.fillRect(0, 475, 900, 3);
    }
    
    drawPixelMech(mecha) {
        const ctx = this.ctx;
        const { x, y, width, height, facing, colors, floatOffset, animationFrame, isAttacking, isDefending, attackDuration, isHit, attackCooldown } = mecha;
        
        const drawY = y + floatOffset;
        
        if (isHit && Math.floor(Date.now() / 50) % 2 === 0) {
            ctx.globalAlpha = 0.5;
        }
        
        if (isDefending) {
            ctx.save();
            ctx.fillStyle = colors.accent + '33';
            ctx.strokeStyle = colors.accent;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(x + width / 2, drawY + height / 2, width * 0.9, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            
            ctx.strokeStyle = colors.secondary + '88';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(x + width / 2, drawY + height / 2, width * 1.1, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        }
        
        const legOffset = animationFrame * 2;
        const legWidth = 14;
        const legHeight = 25;
        
        if (facing === 'right') {
            ctx.fillStyle = colors.dark;
            ctx.fillRect(x + 8, drawY + height - legHeight - 5 + legOffset, legWidth, legHeight);
            ctx.fillRect(x + width - 22, drawY + height - legHeight - 5 - legOffset, legWidth, legHeight);
        } else {
            ctx.fillStyle = colors.dark;
            ctx.fillRect(x + 8, drawY + height - legHeight - 5 - legOffset, legWidth, legHeight);
            ctx.fillRect(x + width - 22, drawY + height - legHeight - 5 + legOffset, legWidth, legHeight);
        }
        
        ctx.fillStyle = colors.primary;
        ctx.fillRect(x + 5, drawY + height - 15, width - 10, 15);
        
        ctx.fillStyle = colors.primary;
        ctx.fillRect(x + 5, drawY + 20, width - 10, height - 40);
        
        ctx.fillStyle = colors.secondary;
        ctx.fillRect(x + 10, drawY + 25, width - 20, height - 50);
        
        const torsoWidth = width - 20;
        const torsoHeight = height - 50;
        
        for (let i = 0; i < 3; i++) {
            ctx.fillStyle = colors.dark + '44';
            ctx.fillRect(x + 15 + i * 18, drawY + 30, 2, torsoHeight - 15);
        }
        
        const headWidth = 35;
        const headHeight = 30;
        const headX = x + (width - headWidth) / 2;
        const headY = drawY;
        
        ctx.fillStyle = colors.primary;
        ctx.fillRect(headX, headY, headWidth, headHeight);
        
        ctx.fillStyle = colors.dark;
        ctx.fillRect(headX + 3, headY + 3, headWidth - 6, headHeight - 6);
        
        ctx.fillStyle = colors.secondary;
        const visorX = facing === 'right' ? headX + 8 : headX + 3;
        ctx.fillRect(visorX, headY + 8, 22, 10);
        
        ctx.fillStyle = '#000';
        ctx.fillRect(visorX + 2, headY + 10, 18, 6);
        
        if (mecha.type === 'player1') {
            ctx.fillStyle = '#ff4444';
            ctx.fillRect(visorX + 4, headY + 11, 14, 4);
        } else {
            ctx.fillStyle = '#00ffff';
            ctx.fillRect(visorX + 4, headY + 11, 14, 4);
        }
        
        let armAngle = 0;
        let armExtend = 0;
        
        if (isAttacking) {
            const attackProgress = 1 - (attackDuration / mecha.attackDurationMax);
            armAngle = Math.sin(attackProgress * Math.PI) * 0.8;
            armExtend = Math.sin(attackProgress * Math.PI) * 30;
        }
        
        const armY = drawY + 30;
        const armWidth = 12;
        const armHeight = 35;
        
        if (facing === 'right') {
            ctx.save();
            ctx.translate(x + width - 5, armY);
            ctx.rotate(armAngle);
            ctx.fillStyle = colors.primary;
            ctx.fillRect(-armWidth, 0, armWidth, armHeight + armExtend);
            ctx.fillStyle = colors.secondary;
            ctx.fillRect(-armWidth + 2, 5, armWidth - 4, armHeight + armExtend - 10);
            
            if (isAttacking && attackProgress > 0.3) {
                this.createAttackParticles(x + width + armExtend, armY + armHeight, colors.accent);
            }
            ctx.restore();
            
            ctx.fillStyle = colors.primary;
            ctx.fillRect(x - 5, armY, armWidth, armHeight);
            ctx.fillStyle = colors.secondary;
            ctx.fillRect(x - 3, armY + 5, armWidth - 4, armHeight - 10);
        } else {
            ctx.save();
            ctx.translate(x + 5, armY);
            ctx.rotate(-armAngle);
            ctx.fillStyle = colors.primary;
            ctx.fillRect(0, 0, armWidth, armHeight + armExtend);
            ctx.fillStyle = colors.secondary;
            ctx.fillRect(2, 5, armWidth - 4, armHeight + armExtend - 10);
            
            if (isAttacking && attackProgress > 0.3) {
                this.createAttackParticles(x - armExtend - 10, armY + armHeight, colors.accent);
            }
            ctx.restore();
            
            ctx.fillStyle = colors.primary;
            ctx.fillRect(x + width - 7, armY, armWidth, armHeight);
            ctx.fillStyle = colors.secondary;
            ctx.fillRect(x + width - 5, armY + 5, armWidth - 4, armHeight - 10);
        }
        
        ctx.fillStyle = colors.accent + '44';
        ctx.beginPath();
        ctx.moveTo(x + width / 2, drawY + height - 30);
        ctx.lineTo(x + width / 2 - 25, drawY + height + 20);
        ctx.lineTo(x + width / 2 + 25, drawY + height + 20);
        ctx.closePath();
        ctx.fill();
        
        if (attackCooldown > 0) {
            const cdWidth = 50;
            const cdHeight = 4;
            const cdX = x + (width - cdWidth) / 2;
            const cdY = drawY - 15;
            
            ctx.fillStyle = '#333';
            ctx.fillRect(cdX, cdY, cdWidth, cdHeight);
            
            const progress = 1 - (attackCooldown / mecha.attackCooldownMax);
            ctx.fillStyle = colors.primary;
            ctx.fillRect(cdX, cdY, cdWidth * progress, cdHeight);
        }
        
        ctx.globalAlpha = 1;
    }
    
    createAttackParticles(x, y, color) {
        for (let i = 0; i < 5; i++) {
            this.particles.push({
                x: x + Math.random() * 20 - 10,
                y: y + Math.random() * 20 - 10,
                vx: (Math.random() - 0.5) * 8,
                vy: (Math.random() - 0.5) * 8,
                life: 0.3,
                maxLife: 0.3,
                color: color,
                size: Math.random() * 4 + 2
            });
        }
    }
    
    updateParticles(deltaTime) {
        this.particles = this.particles.filter(p => {
            p.x += p.vx;
            p.y += p.vy;
            p.life -= deltaTime;
            return p.life > 0;
        });
    }
    
    drawParticles() {
        this.particles.forEach(p => {
            const alpha = p.life / p.maxLife;
            this.ctx.fillStyle = p.color + Math.floor(alpha * 255).toString(16).padStart(2, '0');
            this.ctx.fillRect(Math.floor(p.x), Math.floor(p.y), p.size, p.size);
        });
    }
    
    render(mechas) {
        this.clear();
        this.drawBackground();
        
        mechas.forEach(mecha => {
            this.drawPixelMech(mecha);
        });
        
        this.drawParticles();
    }
}
