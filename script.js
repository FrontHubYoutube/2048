import { Grid } from "./grid.js";
import { Tile } from "./tile.js";

function createModal() {
  const modal = document.createElement("div");
  modal.classList.add("modal");
  document.body.append(modal);
}

function createShadow() {
  const shadow = document.createElement("div");
  shadow.classList.add("shadow");
  document.body.append(shadow);
}

function createModalTitle(title) {
  const modal = document.querySelector(".modal");
  const modalTitle = document.createElement("div");
  modalTitle.classList.add("modalTitle");
  modalTitle.innerHTML = title;
  modal.append(modalTitle);
}

function createModalButton(text, clickFunction) {
  const modal = document.querySelector(".modal");
  const modalButton = document.createElement("div");
  modalButton.classList.add("modalButton");
  modalButton.innerHTML = text;
  modalButton.onclick = clickFunction;
  modal.append(modalButton);
}
createModal();
createShadow();
setTimeout(() => {
  createModalTitle("Готов сыграть?");
  createModalButton("Начать игру", () => {
    const modal = document.querySelector(".modal");
    const modalTitle = document.querySelector(".modalTitle");
    const modalButton = document.querySelector(".modalButton");
    const shadow = document.querySelector(".shadow");
    modal.removeChild(modalTitle);
    modal.removeChild(modalButton);
    modal.classList.add("reverse");
    setTimeout(() => {
      document.body.removeChild(shadow);
      document.body.removeChild(modal);
      start()
    }, 800);
  });
}, 1000);

function start() {
  const gameBoard = document.createElement("div");
  gameBoard.id = "game-board";
  document.body.append(gameBoard);
  const grid = new Grid(gameBoard);
  grid.getRandomEmptyCell().linkTile(new Tile(gameBoard));
  grid.getRandomEmptyCell().linkTile(new Tile(gameBoard));
  const restartBtn = document.createElement("div");
  restartBtn.classList.add("restartBtn");
  restartBtn.innerHTML = "R E S T A R T";
  restartBtn.onclick = restart;
  document.body.append(restartBtn);
  setupInputOnce();


  function setupInputOnce() {
    window.addEventListener("keydown", handleInput, { once: true });
  }

  async function handleInput(event) {
    switch (event.key) {
      case "ArrowUp":
        if (!canMoveUp()) {
          setupInputOnce();
          return;
        }
        await moveUp();
        break;
      case "ArrowDown":
        if (!canMoveDown()) {
          setupInputOnce();
          return;
        }
        await moveDown();
        break;
      case "ArrowLeft":
        if (!canMoveLeft()) {
          setupInputOnce();
          return;
        }
        await moveLeft();
        break;
      case "ArrowRight":
        if (!canMoveRight()) {
          setupInputOnce();
          return;
        }
        await moveRight();
        break;
      default:
        setupInputOnce();
        return;
    }

    const newTile = new Tile(gameBoard);
    grid.getRandomEmptyCell().linkTile(newTile);

    if (!canMoveUp() && !canMoveDown() && !canMoveLeft() && !canMoveRight()) {
      await newTile.waitForAnimationEnd();
      
  createModal();
  createShadow();
  setTimeout(() => {
    createModalTitle("Попробуй еще раз!");
    createModalButton("Начать игру", ()=>{
        const modal = document.querySelector(".modal");
        const modalTitle = document.querySelector(".modalTitle");
        const modalButton = document.querySelector(".modalButton");
        const shadow = document.querySelector(".shadow");
        modal.removeChild(modalTitle);
        modal.removeChild(modalButton);
        modal.classList.add("reverse");
        setTimeout(() => {
          document.body.removeChild(shadow);
          document.body.removeChild(modal);
          restart()
        }, 800);
    });
  }, 1000);
      return;
    }

    setupInputOnce();
  }

  async function moveUp() {
    await slideTiles(grid.cellsGroupedByColumn);
  }

  async function moveDown() {
    await slideTiles(grid.cellsGroupedByReversedColumn);
  }

  async function moveLeft() {
    await slideTiles(grid.cellsGroupedByRow);
  }

  async function moveRight() {
    await slideTiles(grid.cellsGroupedByReversedRow);
  }

  async function slideTiles(groupedCells) {
    const promises = [];

    groupedCells.forEach((group) => slideTilesInGroup(group, promises));

    await Promise.all(promises);
    grid.cells.forEach((cell) => {
      cell.hasTileForMerge() && cell.mergeTiles();
    });
  }

  function slideTilesInGroup(group, promises) {
    for (let i = 1; i < group.length; i++) {
      if (group[i].isEmpty()) {
        continue;
      }

      const cellWithTile = group[i];

      let targetCell;
      let j = i - 1;
      while (j >= 0 && group[j].canAccept(cellWithTile.linkedTile)) {
        targetCell = group[j];
        j--;
      }

      if (!targetCell) {
        continue;
      }

      promises.push(cellWithTile.linkedTile.waitForTransitionEnd());

      if (targetCell.isEmpty()) {
        targetCell.linkTile(cellWithTile.linkedTile);
      } else {
        targetCell.linkTileForMerge(cellWithTile.linkedTile);
      }

      cellWithTile.unlinkTile();
    }
  }

  function canMoveUp() {
    return canMove(grid.cellsGroupedByColumn);
  }

  function canMoveDown() {
    return canMove(grid.cellsGroupedByReversedColumn);
  }

  function canMoveLeft() {
    return canMove(grid.cellsGroupedByRow);
  }

  function canMoveRight() {
    return canMove(grid.cellsGroupedByReversedRow);
  }

  function canMove(groupedCells) {
    return groupedCells.some((group) => canMoveInGroup(group));
  }

  function canMoveInGroup(group) {
    return group.some((cell, index) => {
      if (index === 0) {
        return false;
      }

      if (cell.isEmpty()) {
        return false;
      }

      const targetCell = group[index - 1];
      return targetCell.canAccept(cell.linkedTile);
    });
  }
}


function restart() {
  const gameBoardPrev = document.querySelector("#game-board");
  document.body.removeChild(gameBoardPrev);
  const restartBtn = document.querySelector(".restartBtn");
  document.body.removeChild(restartBtn);
  start();
}
