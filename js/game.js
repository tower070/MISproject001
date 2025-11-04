const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Game variables
let score = 0;
let isGameOver = false;
const gravity = 0.3;  // Reduced gravity for easier control
const jumpForce = -6; // Gentler jump force
const pipeGap = 200;  // Larger gap between pipes
const pipeWidth = 80; // Wider pipes
const pipeSpacing = 300; // More space between pipe pairs

// Rainbow colors for pipes
const rainbowColors = [
    '#FF0000', '#FF7F00', '#FFFF00', '#00FF00', 
    '#0000FF', '#4B0082', '#8B00FF'
];

// Jeff character
const jeff = {
    x: canvas.width / 4,
    y: canvas.height / 2,
    velocity: 0,
    width: 40,
    height: 40,
    draw() {
        // Save the current context state
        ctx.save();
        
        // Create chrome-like gradient
        const gradient = ctx.createLinearGradient(
            this.x, this.y, 
            this.x + this.width, this.y + this.height
        );
        gradient.addColorStop(0, '#4A90E2');  // Light blue
        gradient.addColorStop(0.5, '#2171CD'); // Mid blue
        gradient.addColorStop(1, '#1A5DAE');   // Dark blue

        ctx.fillStyle = gradient;
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 2;

        // Start drawing the Cool S
        ctx.beginPath();
        
        // Calculate points for the S (scaled to fit the character size)
        const w = this.width;
        const h = this.height;
        const x = this.x;
        const y = this.y;
        
        // Draw the Cool S path
        ctx.moveTo(x + w * 0.2, y + h * 0.2);          // Top left start
        ctx.lineTo(x + w * 0.4, y + h * 0.2);          // Top horizontal
        ctx.lineTo(x + w * 0.6, y + h * 0.4);          // Upper right diagonal
        ctx.lineTo(x + w * 0.6, y + h * 0.6);          // Right vertical
        ctx.lineTo(x + w * 0.4, y + h * 0.8);          // Lower right diagonal
        ctx.lineTo(x + w * 0.2, y + h * 0.8);          // Bottom horizontal
        ctx.lineTo(x + w * 0.2, y + h * 0.6);          // Left vertical bottom
        ctx.lineTo(x + w * 0.4, y + h * 0.4);          // Middle diagonal
        ctx.lineTo(x + w * 0.2, y + h * 0.2);          // Back to start
        
        // Add a slight rotation for dynamic effect
        ctx.translate(x + w/2, y + h/2);
        ctx.rotate(this.velocity * 0.05);
        ctx.translate(-(x + w/2), -(y + h/2));
        
        // Fill and stroke the path
        ctx.fill();
        ctx.stroke();
        
        // Add highlights for 3D effect
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x + w * 0.3, y + h * 0.3);
        ctx.lineTo(x + w * 0.5, y + h * 0.5);
        ctx.stroke();
        
        // Restore the context state
        ctx.restore();
    },
    jump() {
        this.velocity = jumpForce;
    },
    update() {
        this.velocity += gravity;
        this.y += this.velocity;

        // Keep in bounds
        if (this.y < 0) {
            this.y = 0;
            this.velocity = 0;
        }
        if (this.y + this.height > canvas.height) {
            this.y = canvas.height - this.height;
            gameOver();
        }
    }
};

// Pipes array
let pipes = [];
class Pipe {
    constructor() {
        this.x = canvas.width;
        this.colorIndex = Math.floor(Math.random() * rainbowColors.length);
        this.topHeight = Math.random() * (canvas.height - pipeGap - 100) + 50;
        this.bottomHeight = canvas.height - this.topHeight - pipeGap;
    }

    draw() {
        ctx.fillStyle = rainbowColors[this.colorIndex];
        // Top pipe
        ctx.fillRect(this.x, 0, pipeWidth, this.topHeight);
        // Bottom pipe
        ctx.fillRect(
            this.x, 
            canvas.height - this.bottomHeight, 
            pipeWidth, 
            this.bottomHeight
        );

        // Add some shine
        const gradient = ctx.createLinearGradient(
            this.x, 0, 
            this.x + pipeWidth, 0
        );
        gradient.addColorStop(0, 'rgba(255,255,255,0.2)');
        gradient.addColorStop(0.5, 'rgba(255,255,255,0)');
        gradient.addColorStop(1, 'rgba(255,255,255,0.2)');
        
        ctx.fillStyle = gradient;
        ctx.fillRect(this.x, 0, pipeWidth, this.topHeight);
        ctx.fillRect(
            this.x, 
            canvas.height - this.bottomHeight, 
            pipeWidth, 
            this.bottomHeight
        );
    }

    update() {
        this.x -= 1.5; // Slower pipe movement speed
        return this.x + pipeWidth < 0;
    }

    checkCollision() {
        const jeffRight = jeff.x + jeff.width;
        const jeffBottom = jeff.y + jeff.height;

        // Check if Jeff is within the pipe's x-coordinates
        if (jeffRight > this.x && jeff.x < this.x + pipeWidth) {
            // Check if Jeff hits the top or bottom pipe
            if (jeff.y < this.topHeight || jeffBottom > canvas.height - this.bottomHeight) {
                return true;
            }
        }
        return false;
    }
}

// Event listeners
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        if (isGameOver) {
            resetGame();
        } else {
            jeff.jump();
        }
    }
});

canvas.addEventListener('click', () => {
    if (isGameOver) {
        resetGame();
    } else {
        jeff.jump();
    }
});

// Game functions
function gameOver() {
    isGameOver = true;
    // Darker overlay
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Main "YOU DIED" text with red gradient
    const gradient = ctx.createLinearGradient(0, canvas.height/2 - 30, 0, canvas.height/2 + 30);
    gradient.addColorStop(0, '#ff0000');    // Bright red at top
    gradient.addColorStop(0.5, '#cc0000');  // Darker red in middle
    gradient.addColorStop(1, '#800000');    // Even darker red at bottom
    
    ctx.fillStyle = gradient;
    ctx.font = 'bold 72px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    // Add text shadow for dramatic effect
    ctx.shadowColor = 'black';
    ctx.shadowBlur = 15;
    ctx.shadowOffsetX = 5;
    ctx.shadowOffsetY = 5;
    
    ctx.fillText('YOU DIED', canvas.width/2, canvas.height/2);
    
    // Reset shadow effects for restart text
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
    
    // Restart text
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '24px Arial';
    ctx.fillText('Click or press Space to restart', canvas.width/2, canvas.height/2 + 60);
}

function resetGame() {
    isGameOver = false;
    score = 0;
    jeff.y = canvas.height / 2;
    jeff.velocity = 0;
    pipes = [];
    document.getElementById('score').textContent = 'Score: ' + score;
}

function updateScore() {
    score++;
    document.getElementById('score').textContent = 'Score: ' + score;
}

// Game loop
function gameLoop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (!isGameOver) {
        // Update and draw Jeff
        jeff.update();
        jeff.draw();

        // Handle pipes
        if (pipes.length === 0 || 
            pipes[pipes.length - 1].x < canvas.width - pipeSpacing) {
            pipes.push(new Pipe());
        }

        pipes = pipes.filter(pipe => {
            if (pipe.checkCollision()) {
                gameOver();
                return false;
            }
            if (pipe.x + pipeWidth === jeff.x) {
                updateScore();
            }
            return !pipe.update();
        });

        pipes.forEach(pipe => pipe.draw());
    }

    requestAnimationFrame(gameLoop);
}

// Start the game
resetGame();
gameLoop();
