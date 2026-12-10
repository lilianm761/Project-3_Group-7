//board
let board;
let boardWidth = 360;
let boardHeight = 640;
let context;

//fish
let fishWidth = 102; //width/height ratio = 408/228 = 34/24
let fishHeight = 72;
let fishX = boardWidth/8;
let fishY = boardHeight/2;
let fishImg;
let wormImg;
let wormWidth = 24;
let wormHeight = 36;
let fish = {
    x : fishX,
    y : fishY,
    width : fishWidth,
    height : fishHeight
}

//lines
let lineArray = [];
let lineWidth = 21; //width/height ration = 484/3072 = 64/512
let lineHeight = 500;
let lineX = boardWidth;
let lineY = 0;

let topLineImg;

//physics
let velocityX = -2; //lines moving left
let velocityY = 0; //fish initial swim up velocity
let gravity = 0.15; //fish sink velocity/acceleration
let maxSinkSpeed = 2.5; //max sink velocity

let gameOver = false;
let gameStarted = false;
let score = 0;

window.onload = function() {
    board = document.getElementById("board");
    board.height = boardHeight;
    board.width = boardWidth;
    context = board.getContext("2d"); // used for drawing on the board

    //load image
    fishImg = new Image();
    fishImg.src = "./game elements/fish.gif"; //fish image
    fishImg.onload = function() {
        context.drawImage(fishImg, fish.x, fish.y, fish.width, fish.height);
    }

    wormImg = new Image();
    wormImg.src = "./game elements/worm.png";

    topLineImg = new Image();
    topLineImg.src = "./game elements/Hook.png"; //top line image

    requestAnimationFrame(update);
    setInterval(placeLines, 2000); //every 2 seconds lines will spawn
    document.addEventListener("keydown", moveFish);
}

function update() {
    requestAnimationFrame(update);
    if (gameOver) {
        return;
    }
    context.clearRect(0, 0, board.width, board.height);

    if (!gameStarted) {
        context.drawImage(fishImg, fish.x, fish.y, fish.width, fish.height);
        context.fillStyle = "white";
        context.font = "15px sans-serif";
        context.fillText("Press W, Spacebar, or Up Arrow to start", 55, 200);
        return;
    }

    //fish
    velocityY += gravity;
    velocityY = Math.min(velocityY, maxSinkSpeed);

    fish.y = Math.max(fish.y + velocityY, 0); //fish can't swim past the board
    context.drawImage(fishImg, fish.x, fish.y, fish.width, fish.height);

    if (fish.y > board.height) {
        gameOver = true;
    }
    //lines
    for (let i = 0; i < lineArray.length; i++) { //lines move left instead of fish moving right
        let line = lineArray[i];
        line.x += velocityX;
        line.worm.x += velocityX;
        context.drawImage(line.img, line.x, line.y, line.width, line.height);

        if (!line.worm.collected) {
            // Crop the transparent padding so the worm's hitbox matches its visible pixels.
            context.drawImage(wormImg, 272, 204, 323, 476, line.worm.x, line.worm.y, wormWidth, wormHeight);

            if (detectCollision(fish, line.worm)) {
                line.worm.collected = true;
                score += 1;
                if (score === 10) {
                    board.style.backgroundImage = 'url("./game elements/background2.png")';
                }
            } else if (line.worm.x + line.worm.width < fish.x + fish.width * 0.4) {
                gameOver = true;
            }
        }

        if (detectCollision(fish, line)) {
            gameOver = true;
        }

        if (line.x + line.width < 0) {
            lineArray.splice(i, 1); //check
            i--;
        }
    }

    //clear lines
    while(lineArray.length > 0 && lineArray[0].x + lineWidth < -lineWidth) {
        lineArray.shift(); //removes lines that go off screen
    }

    //score
    context.fillStyle = "white";
    context.font = "45px sans-serif";
    context.fillText(score, 5, 45);

    if (gameOver) {
        context.fillText ("GAME OVER", 5, 90);

    }

}

function placeLines() {
    if (gameOver || !gameStarted) {
        return;
    }

    let randomLineY = lineY - 1 - Math.random()*(lineHeight*0.75);

    let topLine = {
        img : topLineImg,
        x : lineX,
        y : randomLineY,
        width : lineWidth,
        height : lineHeight,
        worm: {
            x: lineX + (lineWidth - wormWidth) / 2,
            y: randomLineY + lineHeight,
            width: wormWidth,
            height: wormHeight,
            collected: false
        }
    }

    lineArray.push(topLine);
}

function moveFish(e) {
    if (e.code == "Space" || e.code == "ArrowUp" || e.code == "KeyW") {
        gameStarted = true;
        //swim up
        velocityY = -5;
        
        if (gameOver) { // resets game when input key is pressed after the game over screen
            fish.y = fishY;
            lineArray = [];
            score = 0;
            board.style.backgroundImage = "";
            gameOver = false;
        }
    }
}

function detectCollision(fish, line) {
    let fishLeft = fish.x + fish.width * 0.4; // multiplied by the percentage of the image that isn't transparent to make collision more accurate
    let fishRight = fish.x + fish.width * 0.72;
    let fishTop = fish.y + fish.height * 0.31;
    let fishBottom = fish.y + fish.height * 0.58;

    let lineLeft = line.x;
    let lineRight = line.x + line.width;
    let lineTop = line.y;
    let lineBottom = line.y + line.height;

    return fishLeft < lineRight &&
        fishRight > lineLeft &&
        fishTop < lineBottom &&
        fishBottom > lineTop;
}