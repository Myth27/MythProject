class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.renderer = new Renderer(this.canvas);
        this.input = new InputManager();
        
        this.mecha1 = new Mecha(100, 380, 'player1');
        this.mecha2 = new Mecha(740, 380, 'player2');
        
        this.state = 'MENU';
        this.winner = null;
        this.lastTime = 0;
        
        this.p1HealthBar = document.getElementById('p1-health');
        this.p2HealthBar = document.getElementById('p2-health');
        this.p1HealthText = document.getElementById('p1-health-text');
        this.p2HealthText = document.getElementById('p2-health-text');
        
        this.menuScreen = document.getElementById('menu-screen');
        this.countdownScreen = document.getElementById('countdown-screen');
        this.endScreen = document.getElementById('end-screen');
        this.countdownNumber = document.getElementById('countdown-number');
        this.winnerName = document.getElementById('winner-name');
        
        this.startBtn = document.getElementById('start-btn');
        this.restartBtn = document.getElementById('restart-btn');
        
        this.setupEventListeners();
        this.gameLoop(0);
    }
    
    setupEventListeners() {
        this.startBtn.addEventListener('click', () => this.startGame());
        this.restartBtn.addEventListener('click', () => this.restartGame());
    }
    
    startGame() {
        this.state = 'COUNTDOWN';
        this.menuScreen.classList.add('hidden');
        this.countdownScreen.classList.remove('hidden');
        
        this.mecha1.reset(100, 380);
        this.mecha2.reset(740, 380);
        
        let count = 3;
        this.countdownNumber.textContent = count;
        
        const countdownInterval = setInterval(() => {
            count--;
            if (count > 0) {
                this.countdownNumber.textContent = count;
            } else {
                this.countdownNumber.textContent = '开始!';
                setTimeout(() => {
                    this.countdownScreen.classList.add('hidden');
                    this.state = 'PLAYING';
                }, 500);
                clearInterval(countdownInterval);
            }
        }, 1000);
    }
    
    restartGame() {
        this.endScreen.classList.add('hidden');
        this.winner = null;
        this.startGame();
    }
    
    handleInput(deltaTime) {
        if (this.state !== 'PLAYING') return;
        
        const p1Input = this.input.getPlayer1Input();
        const p2Input = this.input.getPlayer2Input();
        
        if (p1Input.left) this.mecha1.move(-1);
        else if (p1Input.right) this.mecha1.move(1);
        
        if (p2Input.left) this.mecha2.move(-1);
        else if (p2Input.right) this.mecha2.move(1);
        
        if (p1Input.attack) this.mecha1.attack();
        if (p2Input.attack) this.mecha2.attack();
        
        this.mecha1.defend(p1Input.defend);
        this.mecha2.defend(p2Input.defend);
    }
    
    checkCollisions() {
        const rect1 = {
            x: this.mecha1.x,
            y: this.mecha1.y,
            width: this.mecha1.width,
            height: this.mecha1.height
        };
        const rect2 = {
            x: this.mecha2.x,
            y: this.mecha2.y,
            width: this.mecha2.width,
            height: this.mecha2.height
        };
        
        const overlap = this.checkCollision(rect1, rect2);
        if (overlap) {
            const pushForce = 2;
            if (this.mecha1.x < this.mecha2.x) {
                this.mecha1.x -= pushForce;
                this.mecha2.x += pushForce;
            } else {
                this.mecha1.x += pushForce;
                this.mecha2.x -= pushForce;
            }
        }
        
        if (this.mecha1.checkAttackHit(this.mecha2)) {
            const damage = this.mecha2.takeDamage(this.mecha1.attackDamage);
            this.renderer.createAttackParticles(
                this.mecha2.x + this.mecha2.width / 2,
                this.mecha2.y + this.mecha2.height / 2,
                '#ff0000'
            );
        }
        
        if (this.mecha2.checkAttackHit(this.mecha1)) {
            const damage = this.mecha1.takeDamage(this.mecha2.attackDamage);
            this.renderer.createAttackParticles(
                this.mecha1.x + this.mecha1.width / 2,
                this.mecha1.y + this.mecha1.height / 2,
                '#ff0000'
            );
        }
    }
    
    checkCollision(rect1, rect2) {
        return rect1.x < rect2.x + rect2.width &&
               rect1.x + rect1.width > rect2.x &&
               rect1.y < rect2.y + rect2.height &&
               rect1.y + rect1.height > rect2.y;
    }
    
    checkWinCondition() {
        if (this.mecha1.health <= 0) {
            this.winner = 'player2';
            this.endGame();
        } else if (this.mecha2.health <= 0) {
            this.winner = 'player1';
            this.endGame();
        }
    }
    
    endGame() {
        this.state = 'END';
        
        this.endScreen.classList.remove('hidden');
        
        this.winnerName.textContent = this.winner === 'player1' ? '烈焰' : '寒霜';
        this.winnerName.className = this.winner;
    }
    
    updateUI() {
        const p1Percent = (this.mecha1.health / this.mecha1.maxHealth) * 100;
        const p2Percent = (this.mecha2.health / this.mecha2.maxHealth) * 100;
        
        this.p1HealthBar.style.width = p1Percent + '%';
        this.p2HealthBar.style.width = p2Percent + '%';
        
        this.p1HealthText.textContent = Math.max(0, Math.floor(this.mecha1.health));
        this.p2HealthText.textContent = Math.max(0, Math.floor(this.mecha2.health));
    }
    
    update(deltaTime) {
        if (this.state === 'PLAYING') {
            this.mecha1.update(deltaTime);
            this.mecha2.update(deltaTime);
            
            this.checkCollisions();
            this.checkWinCondition();
            this.updateUI();
        }
        
        this.renderer.updateParticles(deltaTime);
    }
    
    render() {
        this.renderer.render([this.mecha1, this.mecha2]);
    }
    
    gameLoop(timestamp) {
        const deltaTime = Math.min((timestamp - this.lastTime) / 1000, 0.1);
        this.lastTime = timestamp;
        
        this.handleInput(deltaTime);
        this.update(deltaTime);
        this.render();
        
        requestAnimationFrame((t) => this.gameLoop(t));
    }
}

window.addEventListener('load', () => {
    new Game();
});
