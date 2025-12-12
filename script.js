// script.js (সম্পূর্ণ সংশোধিত কোড)

const board = document.querySelector(".board");

// ******* বোর্ডের ডাইনামিক গ্রিড সেটআপ *******
const numBlocks = 15; // 15x15 গ্রিড
let cols = numBlocks;
let rows = numBlocks;

// বোর্ডের স্টাইল ডাইনামিকভাবে সেট করুন
board.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
board.style.gridTemplateRows = `repeat(${rows}, 1fr)`;
// *******************************************************************


const modal = document.querySelector(".modal");
const startGameModal = document.querySelector(".start-game");
const gameOverModal = document.querySelector(".game-over");

const highScoreElement = document.querySelector(".high-score");
const ScoreElement = document.querySelector(".score");
const timerElement = document.querySelector(".time");

const levelButtons = document.querySelectorAll(".level-btn");
const controlButtons = document.querySelectorAll(".control-btn");

let gameSpeed = 200; 




let touchStartX = 0;
let touchStartY = 0;
const SWIPE_THRESHOLD = 30; 



let food = {
  x: Math.floor(Math.random() * rows),
  y: Math.floor(Math.random() * cols),
};

let interValId = null;
let timerInterValId = null;

const blocks = {};
let snake = [
  {
    x: Math.floor(rows / 2),
    y: Math.floor(cols / 2),
  },
];

let time = `00:00:00`;
let score = 0;
let highScore = localStorage.getItem("highScore")
  ? parseInt(localStorage.getItem("highScore"))
  : 0;

highScoreElement.innerText = highScore;
timerElement.innerText = time.substring(3, 8); // শুধু মিনিট:সেকেন্ড
ScoreElement.innerText = score;

let direction = "up";

// বোর্ড তৈরি করা
for (let row = 0; row < rows; row++) {
  for (let col = 0; col < cols; col++) {
    const block = document.createElement("div");
    block.classList.add("block");
    board.appendChild(block);
    blocks[`${row},${col}`] = block;
  }
}

// সাপের রেন্ডার এবং গেম লজিক
function renderSnake() {
  let head = null;

  // পুরানো সাপের ব্লক থেকে ক্লাস সরান
  snake.forEach((segment) => {
    const block = blocks[`${segment.x},${segment.y}`];
    if (block) {
      block.classList.remove("fill", "head", "up", "down", "left", "right");
    }
  });


  // food রেন্ডার
  const foodBlock = blocks[`${food.x},${food.y}`];
  if (foodBlock) foodBlock.classList.add("food");


  // নতুন মাথা গণনা
  if (direction === "left") head = { x: snake[0].x, y: snake[0].y - 1 };
  else if (direction === "right") head = { x: snake[0].x, y: snake[0].y + 1 };
  else if (direction === "down") head = { x: snake[0].x + 1, y: snake[0].y };
  else if (direction === "up") head = { x: snake[0].x - 1, y: snake[0].y };

  // স্ব-সংঘর্ষ (Self-collision)
  for (let i = 0; i < snake.length; i++) {
    if (snake[i].x === head.x && snake[i].y === head.y) {
      endGame();
      return;
    }
  }

  // দেয়াল সংঘর্ষ (Wall collision)
  if (head.x < 0 || head.y < 0 || head.x >= rows || head.y >= cols) {
    endGame();
    return;
  }

  // খাদ্য সংঘর্ষ (Food collision)
  if (head.x === food.x && head.y === food.y) {
    blocks[`${food.x},${food.y}`].classList.remove("food");

    // নতুন খাদ্যের স্থান তৈরি
    let newFood;
    let isOccupied;
    do {
      newFood = {
        x: Math.floor(Math.random() * rows),
        y: Math.floor(Math.random() * cols),
      };
      isOccupied = snake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
    } while (isOccupied); 

    food = newFood;
    blocks[`${food.x},${food.y}`].classList.add("food");

    snake.unshift(head);
    score++;
    ScoreElement.innerText = score;

    if (score > highScore) {
      highScore = score;
      localStorage.setItem("highScore", highScore.toString());
      highScoreElement.innerText = highScore;
    }
  } else {
    // সাপ সরানো - লেজ মুছে ফেলা
    const tail = snake.pop();
    // এই ব্লককে fill থেকে remove করার দরকার নেই, কারণ এটি সবার শুরুতে করা হয়েছে।

    snake.unshift(head);
  }

  // সাপের শরীর রেন্ডার
  snake.forEach((segment, index) => {
    const block = blocks[`${segment.x},${segment.y}`];
    if (block) {
      block.classList.add("fill");
      if (index === 0) {
        // সাপের মাথা (Head)
        block.classList.add("head");
        block.classList.add(direction); 
      }
    }
  });
}

// গেম শুরু করা
function startGame() {
  // নিশ্চিত করুন যে কোনো পুরানো ইন্টারভাল চলছে না
  if (interValId !== null) return; 

  interValId = setInterval(renderSnake, gameSpeed); 
  timerInterValId = setInterval(() => {
    let [hour, min, sec] = time.split(":").map(Number);
    sec++;
    if (sec === 60) {
      min++;
      sec = 0;
    }
    if (min === 60) {
      hour++;
      min = 0;
      sec = 0;
    }
    time = `${hour.toString().padStart(2, "0")}:${min
      .toString()
      .padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
    timerElement.innerText = time.substring(3, 8);
  }, 1000);
  
  modal.style.display = "none";
}

// গেম শেষ হওয়া
function endGame() {
    clearInterval(interValId);
    clearInterval(timerInterValId);

    interValId = null;
    timerInterValId = null;

    modal.style.display = "flex";
    startGameModal.style.display = "none";
    gameOverModal.style.display = "flex";
    
    // গেম ওভারের পর সকল লেভেল বাটনকে inactive করা
    levelButtons.forEach(btn => btn.classList.remove("active"));
}

// গেম রিস্টার্ট করা
function restartGame() {
    // সকল ব্লক থেকে fill, head, food এবং দিকনির্দেশক ক্লাস সরান
    Object.values(blocks).forEach(block => {
        block.classList.remove("fill", "head", "food", "up", "down", "left", "right");
    });
   
    score = 0;
    time = `00:00:00`;
    ScoreElement.innerText = score; 
    timerElement.innerText = time.substring(3, 8);
    highScoreElement.innerText = highScore; // নিশ্চিত করুন হাইস্কোর ঠিক আছে

    snake = [{ x: Math.floor(rows / 2), y: Math.floor(cols / 2) }];
    direction = "up";

    // নতুন খাদ্যের স্থান তৈরি
    let newFood;
    let isOccupied;
    do {
      newFood = {
        x: Math.floor(Math.random() * rows),
        y: Math.floor(Math.random() * cols),
      };
      isOccupied = snake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
    } while (isOccupied); 

    food = newFood;

    // গেম শুরু
    startGame();
}

// *** ইভেন্ট লিসেনার্স ***

// লেভেল সিলেক্ট করার লজিক (Start এবং Restart উভয় ক্ষেত্রেই কাজ করবে)
levelButtons.forEach((button) => {
  button.addEventListener("click", (e) => {
    
    // 1. সকল বাটন থেকে active ক্লাস সরান
    levelButtons.forEach(btn => btn.classList.remove("active"));
    
    // 2. ক্লিক করা বাটনে active ক্লাস যোগ করুন
    e.target.classList.add("active");
    
    // 3. গতির মান আপডেট করুন
    gameSpeed = parseInt(e.target.dataset.speed);

    // 4. গেম শুরু/রিস্টার্ট
    if (gameOverModal.style.display === "flex") {
        // যদি গেম ওভার অবস্থায় থাকে, তাহলে রিস্টার্ট হবে
        gameOverModal.style.display = "none";
        restartGame();
    } else {
        // যদি স্টার্ট অবস্থায় থাকে, তাহলে শুরু হবে
        startGame();
    }
  });
});

// কী-বোর্ড কন্ট্রোল
addEventListener("keydown", (e) => {
  if (e.key === "ArrowUp" && direction !== "down") direction = "up";
  else if (e.key === "ArrowDown" && direction !== "up") direction = "down";
  else if (e.key === "ArrowRight" && direction !== "left") direction = "right";
  else if (e.key === "ArrowLeft" && direction !== "right") direction = "left";
});

// Enter/Space কী-বোর্ড দিয়ে ডিফল্ট লেভেলে শুরু করার লজিক
document.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    // যদি মোডাল দৃশ্যমান থাকে এবং গেম চলছে না
    if (modal.style.display === "flex" && interValId === null) {
      // বর্তমানে active বাটনটি খুঁজে ক্লিক করুন
      const activeBtn = document.querySelector(".level-btn.active");
      if (activeBtn) {
        activeBtn.click();
      }
    }
  }
});


// script.js এর একদম শেষে, বা Key controls এর পরে যোগ করুন

// *** টাচ কন্ট্রোল লজিক ***
// *** টাচ কন্ট্রোল লজিক (আপনার বিদ্যমান কী-বোর্ড লজিকের ঠিক পরে) ***
controlButtons.forEach(button => {
    button.addEventListener("click", () => {
        // গেম না চললে বা মোডাল দৃশ্যমান থাকলে টাচ কন্ট্রোল কাজ করবে না
        if (interValId === null || modal.style.display === "flex") return; 

        const newDirection = button.dataset.direction;
        
        // সাপের বর্তমান দিকের বিপরীতে যাওয়া আটকানো (Reverse Move Block)
        if (newDirection === "up" && direction !== "down") {
            direction = "up";
        } else if (newDirection === "down" && direction !== "up") {
            direction = "down";
        } else if (newDirection === "right" && direction !== "left") {
            direction = "right";
        } else if (newDirection === "left" && direction !== "right") {
            direction = "left";
        }
    });
});

// script.js (টাচ সোয়াইপ কন্ট্রোল লজিক)

function handleTouchMove(e) {
  // নিশ্চিত করুন যে শুধুমাত্র একটি আঙুল ব্যবহার করা হচ্ছে
  if (e.touches.length !== 1) return;

  // যদি গেম না চলছে বা মোডাল দৃশ্যমান থাকে, তাহলে সোয়াইপ কাজ করবে না
  if (interValId === null || modal.style.display === "flex") return; 

  const touchEndX = e.touches[0].clientX;
  const touchEndY = e.touches[0].clientY;

  // X এবং Y অক্ষ বরাবর সরণের হিসাব
  const deltaX = touchEndX - touchStartX;
  const deltaY = touchEndY - touchStartY;

  // নিশ্চিত করুন যে গেমটি সোয়াইপ দ্বারা নিয়ন্ত্রিত হচ্ছে, স্ক্রল নয়
  e.preventDefault(); 

  // সোয়াইপের মান থ্রেশহোল্ড (SWIPE_THRESHOLD) এর চেয়ে কম হলে ইগনোর করুন 
  if (Math.abs(deltaX) < SWIPE_THRESHOLD && Math.abs(deltaY) < SWIPE_THRESHOLD) {
    return;
  }
  
  let newDirection;

  // X এবং Y অক্ষের মধ্যে কোনটি বেশি সরালো, তা চেক করা
  if (Math.abs(deltaX) > Math.abs(deltaY)) {
    // আনুভূমিক সোয়াইপ (Horizontal Swipe)
    newDirection = deltaX > 0 ? "right" : "left";
  } else {
    // উল্লম্ব সোয়াইপ (Vertical Swipe)
    newDirection = deltaY > 0 ? "down" : "up";
  }

  // সাপের বর্তমান দিকের বিপরীতে যাওয়া আটকানো (Reverse Move Block)
  if (newDirection === "up" && direction !== "down") {
    direction = "up";
  } else if (newDirection === "down" && direction !== "up") {
    direction = "down";
  } else if (newDirection === "right" && direction !== "left") {
    direction = "right";
  } else if (newDirection === "left" && direction !== "right") {
    direction = "left";
  }

  // সোয়াইপ সম্পন্ন হওয়ার পর নতুন স্থানাঙ্ক দিয়ে শুরু স্থানাঙ্ক আপডেট করা 
  // যাতে একটি টাচকে অনেকগুলো সোয়াইপ হিসেবে না ধরে।
  touchStartX = touchEndX;
  touchStartY = touchEndY;
}



// টাচ শুরু (Start)
board.addEventListener("touchstart", (e) => {
  // স্ক্রল আটকানো
  e.preventDefault(); 
  
  // প্রথম টাচের স্থানাঙ্ক সংরক্ষণ করা
  touchStartX = e.touches[0].clientX;
  touchStartY = e.touches[0].clientY;
});

// টাচ মুভ (Move)
board.addEventListener("touchmove", handleTouchMove);

// টাচ শেষ (End) - সোয়াইপ শেষ হলে নতুন টাচের জন্য প্রস্তুত হওয়া
board.addEventListener("touchend", () => {
  // পরবর্তী সোয়াইপের জন্য স্থানাঙ্ক রিসেট করা
  touchStartX = 0;
  touchStartY = 0;
});

// Initial Render to show the start screen snake
snake.forEach((segment, index) => {
    const block = blocks[`${segment.x},${segment.y}`];
    if (block) {
      block.classList.add("fill");
      if (index === 0) {
        block.classList.add("head");
        block.classList.add(direction); 
      }
    }
  });
blocks[`${food.x},${food.y}`].classList.add("food");