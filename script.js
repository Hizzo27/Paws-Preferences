const TOTAL_CATS = 10;

const container = document.getElementById("cardContainer");
const likeBtn = document.getElementById("likeBtn");
const dislikeBtn = document.getElementById("dislikeBtn");
const summaryDiv = document.getElementById("summary");
const likedCountSpan = document.getElementById("likedCount");
const likedCatsDiv = document.getElementById("likedCats");

let cards = [];
let currentIndex = 0;
let likedCats = [];

// -------------------- Load Cat Cards --------------------
async function loadCats() {
  for (let i = TOTAL_CATS - 1; i >= 0; i--) {
    const imgUrl = `https://cataas.com/cat?random=${Date.now()}-${i}`;
    const card = document.createElement("div");
    card.className = "card";
    card.style.backgroundImage = `url(${imgUrl})`;

    // Add indicator to card
    const indicator = document.createElement("div");
    indicator.className = "indicator";
    card.appendChild(indicator);

    container.appendChild(card);
    cards.unshift({ element: card, url: imgUrl });
  }
}

// -------------------- Swipe Logic --------------------
function swipeCard(direction) {
  if (currentIndex >= cards.length) return;

  const card = cards[currentIndex].element;
  card.style.transition = "transform 0.3s ease, opacity 0.3s ease";
  card.style.transform = `translateX(${direction === "right" ? 500 : -500}px) rotate(${direction === "right" ? 20 : -20}deg)`;
  card.style.opacity = 0;

  if (direction === "right") likedCats.push(cards[currentIndex].url);

  currentIndex++;

  if (currentIndex >= cards.length) {
    showSummary();
  }
}

// -------------------- Show Summary --------------------
function showSummary() {
  container.style.display = "none";
  document.getElementById("buttons").style.display = "none";
  summaryDiv.classList.remove("hidden");
  likedCountSpan.textContent = likedCats.length;

  likedCats.forEach(url => {
    const img = document.createElement("img");
    img.src = url;
    likedCatsDiv.appendChild(img);

    // Make image clickable
    img.style.cursor = "pointer";
    img.addEventListener("click", () => {
      modalImg.src = url;
      modal.classList.remove("hidden");
    });
  });
}

// -------------------- Modal Logic --------------------
const modal = document.getElementById("modal");
const modalImg = document.getElementById("modalImg");
const modalClose = document.getElementById("modalClose");

modalClose.addEventListener("click", () => modal.classList.add("hidden"));
modal.addEventListener("click", (e) => {
  if (e.target === modal) modal.classList.add("hidden");
});


// -------------------- Button Events --------------------
likeBtn.addEventListener("click", () => swipeCard("right"));
dislikeBtn.addEventListener("click", () => swipeCard("left"));

// -------------------- Touch Events --------------------
let touchStartX = 0;
container.addEventListener("touchstart", e => {
  if (currentIndex >= cards.length) return;
  touchStartX = e.touches[0].clientX;
});
container.addEventListener("touchmove", e => {
  if (currentIndex >= cards.length) return;
  const touchX = e.touches[0].clientX;
  const deltaX = touchX - touchStartX;
  const card = cards[currentIndex].element;
  card.style.transition = "none";
  card.style.transform = `translateX(${deltaX}px) rotate(${deltaX / 20}deg)`;

  const indicator = card.querySelector(".indicator");
  if (deltaX > 20) {
    indicator.innerText = "LIKE ❤️";
    indicator.classList.add("like");
    indicator.classList.remove("dislike");
    indicator.style.opacity = Math.min(deltaX / 100, 1);
  } else if (deltaX < -20) {
    indicator.innerText = "DISLIKE ❌";
    indicator.classList.add("dislike");
    indicator.classList.remove("like");
    indicator.style.opacity = Math.min(-deltaX / 100, 1);
  } else {
    indicator.style.opacity = 0;
  }
});
container.addEventListener("touchend", e => {
  if (currentIndex >= cards.length) return;
  const touchEndX = e.changedTouches[0].clientX;
  const deltaX = touchEndX - touchStartX;
  const card = cards[currentIndex].element;
  const indicator = card.querySelector(".indicator");
  indicator.style.opacity = 0;

  if (deltaX > 100) swipeCard("right");
  else if (deltaX < -100) swipeCard("left");
  else card.style.transform = "translateX(0) rotate(0)";
});

// -------------------- Mouse Drag --------------------
let isDragging = false;
let dragStartX = 0;
let currentCard = null;

function onMouseMove(e) {
  if (!isDragging || !currentCard) return;
  const deltaX = e.clientX - dragStartX;
  currentCard.style.transform = `translateX(${deltaX}px) rotate(${deltaX / 20}deg)`;

  const indicator = currentCard.querySelector(".indicator");
  if (deltaX > 20) {
    indicator.innerText = "LIKE ❤️";
    indicator.classList.add("like");
    indicator.classList.remove("dislike");
    indicator.style.opacity = Math.min(deltaX / 100, 1);
  } else if (deltaX < -20) {
    indicator.innerText = "DISLIKE ❌";
    indicator.classList.add("dislike");
    indicator.classList.remove("like");
    indicator.style.opacity = Math.min(-deltaX / 100, 1);
  } else {
    indicator.style.opacity = 0;
  }
}

function endDrag(e) {
  if (!isDragging || !currentCard) return;

  const deltaX = e.clientX - dragStartX;
  const threshold = 100;
  const indicator = currentCard.querySelector(".indicator");
  indicator.style.opacity = 0;

  if (deltaX > threshold) swipeCard("right");
  else if (deltaX < -threshold) swipeCard("left");
  else currentCard.style.transform = "translateX(0) rotate(0)";

  isDragging = false;
  currentCard = null;

  document.removeEventListener("mousemove", onMouseMove);
  document.removeEventListener("mouseup", endDrag);
}

container.addEventListener("mousedown", e => {
  if (currentIndex >= cards.length) return;
  isDragging = true;
  dragStartX = e.clientX;
  currentCard = cards[currentIndex].element;
  currentCard.style.transition = "none";

  document.addEventListener("mousemove", onMouseMove);
  document.addEventListener("mouseup", endDrag);
});

// Prevent image dragging
container.addEventListener("dragstart", e => e.preventDefault());

// -------------------- Initialize --------------------
loadCats();
