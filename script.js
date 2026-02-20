const container = document.getElementById('container');
let isSelecting = false;
let selectionBox = null;
let startX = 0, startY = 0;
let dragBox = null;
let offsetX = 0, offsetY = 0;

// Selection logic
container.addEventListener('mousedown', (e) => {
  if (e.target.classList.contains('box')) return;
  isSelecting = true;
  startX = e.offsetX;
  startY = e.offsetY;
  selectionBox = document.createElement('div');
  selectionBox.className = 'selection';
  selectionBox.style.left = `${startX}px`;
  selectionBox.style.top = `${startY}px`;
  selectionBox.style.width = '0px';
  selectionBox.style.height = '0px';
  container.appendChild(selectionBox);
});

container.addEventListener('mousemove', (e) => {
  if (!isSelecting) return;
  const currX = e.offsetX;
  const currY = e.offsetY;
  const x = Math.min(startX, currX);
  const y = Math.min(startY, currY);
  const w = Math.abs(currX - startX);
  const h = Math.abs(currY - startY);
  selectionBox.style.left = `${x}px`;
  selectionBox.style.top = `${y}px`;
  selectionBox.style.width = `${w}px`;
  selectionBox.style.height = `${h}px`;
});

container.addEventListener('mouseup', (e) => {
  if (!isSelecting) return;
  isSelecting = false;
  const rect = selectionBox.getBoundingClientRect();
  selectionBox.remove();
  // Create draggable box
  dragBox = document.createElement('div');
  dragBox.className = 'box';
  dragBox.style.left = `${rect.left - container.getBoundingClientRect().left}px`;
  dragBox.style.top = `${rect.top - container.getBoundingClientRect().top}px`;
  dragBox.style.width = `${rect.width}px`;
  dragBox.style.height = `${rect.height}px`;
  container.appendChild(dragBox);
  // Remove box on double-click
  dragBox.addEventListener('dblclick', function() {
    dragBox.remove();
  });
  // No circle spawn when a box is created
});

// Drag logic
container.addEventListener('mousedown', (e) => {
  if (e.target.classList.contains('box')) {
    dragBox = e.target;
    // Use clientX/clientY for absolute mouse position
    const boxRect = dragBox.getBoundingClientRect();
    offsetX = e.clientX - boxRect.left;
    offsetY = e.clientY - boxRect.top;
    document.addEventListener('mousemove', dragMove);
    document.addEventListener('mouseup', dragEnd);
  }
});


function dragMove(e) {
  // Calculate new position relative to container
  const containerRect = container.getBoundingClientRect();
  const x = e.clientX - containerRect.left - offsetX;
  const y = e.clientY - containerRect.top - offsetY;
  dragBox.style.left = `${x}px`;
  dragBox.style.top = `${y}px`;
}

function dragEnd() {
  document.removeEventListener('mousemove', dragMove);
  document.removeEventListener('mouseup', dragEnd);
}


// --- Circles logic ---
const circles = [];
const boxes = () => Array.from(document.querySelectorAll('.box'));

function spawnCircle() {
  if (circles.length >= 100) return;
  const circle = document.createElement('div');
  circle.className = 'circle';
  // Use clientWidth/clientHeight for more reliable sizing
  const x = Math.random() * (container.clientWidth - 40);
  const y = Math.random() * (container.clientHeight - 40);
  circle.style.left = `${x}px`;
  circle.style.top = `${y}px`;
  // Random velocity
  circle.vx = (Math.random() - 0.5) * 4 + 2 * (Math.random() < 0.5 ? 1 : -1);
  circle.vy = (Math.random() - 0.5) * 4 + 2 * (Math.random() < 0.5 ? 1 : -1);
  container.appendChild(circle);
  circles.push(circle);
}

function moveCircles() {
  const width = container.clientWidth;
  const height = container.clientHeight;
  for (let i = 0; i < circles.length; i++) {
    const c = circles[i];
    let x = parseFloat(c.style.left);
    let y = parseFloat(c.style.top);
    x += c.vx;
    y += c.vy;
    // Remove circle if it goes off the screen
    if (x < -40 || x > width || y < -40 || y > height) {
      c.remove();
      circles.splice(i, 1);
      i--;
      continue;
    }
    c.style.left = `${x}px`;
    c.style.top = `${y}px`;

    // Circle-circle collision (bounce)
    for (let j = i + 1; j < circles.length; j++) {
      const c2 = circles[j];
      const x1 = parseFloat(c.style.left) + 20;
      const y1 = parseFloat(c.style.top) + 20;
      const x2 = parseFloat(c2.style.left) + 20;
      const y2 = parseFloat(c2.style.top) + 20;
      const dx = x2 - x1;
      const dy = y2 - y1;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 40) {
        // Simple elastic collision: swap velocities
        const tempVx = c.vx;
        const tempVy = c.vy;
        c.vx = c2.vx;
        c.vy = c2.vy;
        c2.vx = tempVx;
        c2.vy = tempVy;
        // Move circles apart to prevent sticking
        const overlap = 40 - dist;
        const nx = dx / dist;
        const ny = dy / dist;
        c.style.left = `${parseFloat(c.style.left) - nx * overlap / 2}px`;
        c.style.top = `${parseFloat(c.style.top) - ny * overlap / 2}px`;
        c2.style.left = `${parseFloat(c2.style.left) + nx * overlap / 2}px`;
        c2.style.top = `${parseFloat(c2.style.top) + ny * overlap / 2}px`;
      }
    }

    // Check collision with boxes
    for (const box of boxes()) {
      if (circleBoxCollision(c, box)) {
        // Bounce the circle off the box
        // Calculate normal
        const cx = parseFloat(c.style.left) + 20;
        const cy = parseFloat(c.style.top) + 20;
        const bx = parseFloat(box.style.left);
        const by = parseFloat(box.style.top);
        const bw = parseFloat(box.style.width);
        const bh = parseFloat(box.style.height);
        // Find closest point on box to circle center
        const closestX = Math.max(bx, Math.min(cx, bx + bw));
        const closestY = Math.max(by, Math.min(cy, by + bh));
        const dx = cx - closestX;
        const dy = cy - closestY;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        // Reflect velocity
        const nx = dx / dist;
        const ny = dy / dist;
        // Dot product
        const dot = c.vx * nx + c.vy * ny;
        c.vx = c.vx - 2 * dot * nx;
        c.vy = c.vy - 2 * dot * ny;
        // Move circle out of collision
        c.style.left = `${parseFloat(c.style.left) + nx * (20 - dist)}px`;
        c.style.top = `${parseFloat(c.style.top) + ny * (20 - dist)}px`;
      }
    }
  }
}

function circleBoxCollision(circle, box) {
  // Get circle center and box rect
  const cx = parseFloat(circle.style.left) + 20;
  const cy = parseFloat(circle.style.top) + 20;
  const bx = parseFloat(box.style.left);
  const by = parseFloat(box.style.top);
  const bw = parseFloat(box.style.width);
  const bh = parseFloat(box.style.height);
  // Find closest point on box to circle center
  const closestX = Math.max(bx, Math.min(cx, bx + bw));
  const closestY = Math.max(by, Math.min(cy, by + bh));
  // Distance to closest point
  const dx = cx - closestX;
  const dy = cy - closestY;
  return dx * dx + dy * dy < 400; // 20px radius squared
}

// Spawn circles every 2 seconds
setInterval(spawnCircle, 500);
// Move circles every frame
function animate() {
  moveCircles();
  requestAnimationFrame(animate);
}
animate();
