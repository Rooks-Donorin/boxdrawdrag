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
