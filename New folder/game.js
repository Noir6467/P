const canvas = document.getElementById('pong');
const ctx = canvas.getContext('2d');

// Game constants
const PADDLE_WIDTH = 15;
const PADDLE_HEIGHT = 100;
const BALL_RADIUS = 12;
const AI_SPEED = 4;
const PLAYER_MARGIN = 20;
const AI_MARGIN = canvas.width - PADDLE_WIDTH - 20;

// Game objects
let player = {
    x: PLAYER_MARGIN,
    y: canvas.height / 2 - PADDLE_HEIGHT / 2,
    width: PADDLE_WIDTH,
    height: PADDLE_HEIGHT,
    color: '#4CAF50'
};

let ai = {
    x: AI_MARGIN,
    y: canvas.height / 2 - PADDLE_HEIGHT / 2,
    width: PADDLE_WIDTH,
    height: PADDLE_HEIGHT,
    color: '#F44336'
};

let ball = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    radius: BALL_RADIUS,
    speed: 6,
    velocityX: 6 * (Math.random() > 0.5 ? 1 : -1),
    velocityY: 5 * (Math.random() > 0.5 ? 1 : -1),
    color: '#FFC107'
};

let playerScore = 0;
let aiScore = 0;

// Draw functions
function drawRect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
}

function drawCircle(x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2, false);
    ctx.closePath();
    ctx.fill();
}

function drawText(text, x, y, color) {
    ctx.fillStyle = color;
    ctx.font = '40px Arial';
    ctx.fillText(text, x, y);
}

function drawNet() {
    ctx.strokeStyle = "#fff";
    ctx.setLineDash([10, 15]);
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.stroke();
    ctx.setLineDash([]);
}

// Main render
function render() {
    // Clear canvas
    drawRect(0, 0, canvas.width, canvas.height, '#222');

    // Net
    drawNet();

    // Scores
    drawText(playerScore, canvas.width / 4, 60, "#fff");
    drawText(aiScore, 3 * canvas.width / 4, 60, "#fff");

    // Paddles and Ball
    drawRect(player.x, player.y, player.width, player.height, player.color);
    drawRect(ai.x, ai.y, ai.width, ai.height, ai.color);
    drawCircle(ball.x, ball.y, ball.radius, ball.color);
}

// Move player's paddle with mouse
canvas.addEventListener("mousemove", function(evt) {
    const rect = canvas.getBoundingClientRect();
    let mouseY = evt.clientY - rect.top;
    player.y = mouseY - player.height / 2;

    // Clamp paddle within canvas
    if (player.y < 0) player.y = 0;
    if (player.y + player.height > canvas.height)
        player.y = canvas.height - player.height;
});

// Simple AI movement
function moveAI() {
    // Center of AI paddle
    let aiCenter = ai.y + ai.height / 2;
    if (ball.y < aiCenter - 15) {
        ai.y -= AI_SPEED;
    } else if (ball.y > aiCenter + 15) {
        ai.y += AI_SPEED;
    }
    // Clamp within canvas
    if (ai.y < 0) ai.y = 0;
    if (ai.y + ai.height > canvas.height)
        ai.y = canvas.height - ai.height;
}

// Collision detection
function collision(b, p) {
    return (
        b.x + b.radius > p.x &&
        b.x - b.radius < p.x + p.width &&
        b.y + b.radius > p.y &&
        b.y - b.radius < p.y + p.height
    );
}

// Reset ball to center
function resetBall() {
    ball.x = canvas.width / 2;
    ball.y = canvas.height / 2;
    ball.velocityX *= -1;
    ball.velocityY = (Math.random() > 0.5 ? 1 : -1) * (4 + Math.random() * 2);
    ball.speed = 6;
}

// Update game state
function update() {
    // Move ball
    ball.x += ball.velocityX;
    ball.y += ball.velocityY;

    // AI movement
    moveAI();

    // Top/bottom wall collision
    if (ball.y - ball.radius < 0 || ball.y + ball.radius > canvas.height) {
        ball.velocityY = -ball.velocityY;
    }

    // Paddle collisions
    let paddle = ball.x < canvas.width / 2 ? player : ai;
    if (collision(ball, paddle)) {
        // Calculate collide point
        let collidePoint = ball.y - (paddle.y + paddle.height / 2);
        collidePoint = collidePoint / (paddle.height / 2);

        // Calculate angle in radians (max 45deg)
        let angleRad = collidePoint * (Math.PI / 4);

        // Direction: left or right
        let direction = ball.x < canvas.width / 2 ? 1 : -1;

        // Change velocity
        ball.velocityX = direction * ball.speed * Math.cos(angleRad);
        ball.velocityY = ball.speed * Math.sin(angleRad);

        // Slightly increase speed each hit
        ball.speed += 0.3;
    }

    // Left/right wall: score
    if (ball.x - ball.radius < 0) {
        aiScore++;
        resetBall();
    } else if (ball.x + ball.radius > canvas.width) {
        playerScore++;
        resetBall();
    }
}

// Main game loop
function game() {
    update();
    render();
    requestAnimationFrame(game);
}

// Start game
game();