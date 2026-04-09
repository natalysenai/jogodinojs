class DinoGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.w = this.canvas.width;
        this.h = this.canvas.height;
        
        // Game vars
        this.score = 0;
        this.highScore = localStorage.getItem('dinoHigh') || 0;
        this.gameRunning = true;
        this.speed = 4;
        this.frame = 0;
        
        // Dino
        this.dino = { 
            x: 50, 
            y: 200, 
            vy: 0, 
            jump: -14, 
            grounded: true,
            width: 30,
            height: 30
        };
        
        // Obstáculos (NOVO: array com 3 tipos!)
        this.obstacles = [];
        
        this.updateHighScore();
        this.setupEvents();
        this.gameLoop();
    }
    
    setupEvents() {
        this.canvas.onclick = () => this.jump();
        document.onkeydown = (e) => {
            if(e.code === 'Space') {
                e.preventDefault();
                this.jump();
            }
        };
    }
    
    jump() {
        if(this.dino.grounded) {
            this.dino.vy = this.dino.jump;
            this.dino.grounded = false;
        }
    }
    
    spawnObstacle() {
        const types = [
            // Tipo 1: Cactus baixo
            { x: this.w, y: 210, width: 20, height: 30, color: '#228B22' },
            // Tipo 2: Cactus alto  
            { x: this.w, y: 170, width: 18, height: 50, color: '#006400' },
            // Tipo 3: Cactus duplo (MAIS DIFÍCIL)
            { x: this.w, y: 190, width: 25, height: 40, color: '#32CD32' }
        ];
        
        // Dificuldade crescente: mais chance de cactos altos
        const type = Math.random() < 0.6 ? 1 : Math.random() < 0.8 ? 2 : 0;
        this.obstacles.push(types[type]);
    }
    
    update() {
        if(!this.gameRunning) return;
        
        this.frame++;
        
        // Dino physics
        this.dino.vy += 0.6;
        this.dino.y += this.dino.vy;
        if(this.dino.y >= 200) {
            this.dino.y = 200;
            this.dino.vy = 0;
            this.dino.grounded = true;
        }
        
        // Spawn obstáculos (mais frequente)
        if(this.frame % 80 === 0) {
            this.spawnObstacle();
        }
        
        // Update obstáculos
        for(let i = this.obstacles.length - 1; i >= 0; i--) {
            const obs = this.obstacles[i];
            obs.x -= this.speed;
            
            // Score
            if(obs.x + obs.width < this.dino.x && !obs.scored) {
                obs.scored = true;
                this.score++;
                this.speed += 0.03;  // Aumenta velocidade
                this.updateScore();
            }
            
            // Remove off-screen
            if(obs.x < -obs.width) {
                this.obstacles.splice(i, 1);
            }
        }
        
        // COLISÃO com TODOS obstáculos
        for(let obs of this.obstacles) {
            const dx = obs.x - this.dino.x;
            const dy = obs.y - this.dino.y;
            
            if(dx < this.dino.width && dx > -obs.width &&
               dy < this.dino.height && dy > -obs.height) {
                this.gameOver();
                return;
            }
        }
    }
    
    draw() {
        // Fundo
        this.ctx.fillStyle = '#90EE90';
        this.ctx.fillRect(0, 0, this.w, this.h);
        
        
        // Chão com linhas
        this.ctx.fillStyle = '#8B4513';
        this.ctx.fillRect(0, 220, this.w, 80);
        this.ctx.fillStyle = '#A0522D';
        for(let x = 0; x < this.w; x += 40) {
            this.ctx.fillRect(x, 225, 30, 10);
        }
        
        // Dino (MELHORADO)
        this.ctx.save();
        this.ctx.translate(this.dino.x + 15, this.dino.y + 15);
        
        // Corpo
        this.ctx.fillStyle = '#4a4a4a';
        this.ctx.shadowColor = '#000';
        this.ctx.shadowBlur = 15;
        this.ctx.fillRect(-15, -15, 30, 30);
        
        // Olho
        this.ctx.fillStyle = '#fff';
        this.ctx.beginPath();
        this.ctx.arc(-5, -5, 6, 0, Math.PI*2);
        this.ctx.fill();
        this.ctx.fillStyle = '#000';
        this.ctx.beginPath();
        this.ctx.arc(-3, -4, 3, 0, Math.PI*2);
        this.ctx.fill();
        
        // Rabo
        this.ctx.fillStyle = '#4a4a4a';
        this.ctx.fillRect(-18, -5, 8, 10);
        this.ctx.restore();
        
        // Obstáculos
        this.obstacles.forEach(obs => {
            this.ctx.fillStyle = obs.color;
            this.ctx.shadowColor = obs.color;
            this.ctx.shadowBlur = 10;
            this.ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
            this.ctx.shadowBlur = 0;
        });
        
        // Score (MAIOR e MELHOR)
        this.ctx.fillStyle = '#000';
        this.ctx.font = 'bold 36px Arial';
        this.ctx.textAlign = 'left';
        this.ctx.shadowColor = '#fff';
        this.ctx.shadowBlur = 5;
        this.ctx.fillText(this.score, 25, 45);
        this.ctx.shadowBlur = 0;
    }
    
    updateScore() {
        document.getElementById('score').textContent = this.score;
    }
    
    updateHighScore() {
        document.getElementById('highScore').textContent = this.highScore;
    }
    
    gameOver() {
        this.gameRunning = false;
        if(this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('dinoHigh', this.highScore);
            this.updateHighScore();
        }
        setTimeout(() => {
            if(confirm(`💥 GAME OVER!\nPontos: ${this.score}\nRecord: ${this.highScore}\nVelocidade Final: ${this.speed.toFixed(1)}x\n\n🔄 Jogar Novamente?`)) {
                this.restart();
            }
        }, 300);
    }
    
    restart() {
        this.score = 0;
        this.speed = 4;
        this.frame = 0;
        this.gameRunning = true;
        this.dino.y = 200;
        this.dino.vy = 0;
        this.dino.grounded = true;
        this.obstacles = [];
        this.updateScore();
    }
    
    gameLoop() {
        this.update();
        this.draw();
        requestAnimationFrame(() => this.gameLoop());
    }
}

window.onload = () => new DinoGame();