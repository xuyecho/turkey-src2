// input.js — keyboard and mouse state for the game.
// The turkey answers to arrows or WASD, Space to jump, Shift to dash,
// P to pause and M to mute; menus answer to the mouse and to Enter.

export class Input {
  constructor(canvas) {
    this.left = false;
    this.right = false;
    this.up = false;
    this.down = false;
    this.dash = false;
    this.jumpPressed = false; // edge trigger, consumed by the turkey
    this.confirmPressed = false; // Enter/Space/click on a menu
    this.pausePressed = false;
    this.mutePressed = false;
    window.addEventListener('keydown', (event) => this.setKey(event, true));
    window.addEventListener('keyup', (event) => this.setKey(event, false));
    canvas.addEventListener('pointerdown', () => {
      this.confirmPressed = true;
    });
  }

  setKey(event, isDown) {
    const code = event.code;
    if (code === 'ArrowLeft' || code === 'KeyA') this.left = isDown;
    else if (code === 'ArrowRight' || code === 'KeyD') this.right = isDown;
    else if (code === 'ArrowDown' || code === 'KeyS') this.down = isDown;
    else if (code === 'ShiftLeft' || code === 'ShiftRight') this.dash = isDown;
    else if (code === 'ArrowUp' || code === 'KeyW' || code === 'Space') {
      if (isDown && !event.repeat) this.jumpPressed = true;
      this.up = isDown;
      if (code === 'Space') event.preventDefault();
    } else if (code === 'Enter') {
      if (isDown && !event.repeat) this.confirmPressed = true;
    } else if (code === 'KeyP') {
      if (isDown && !event.repeat) this.pausePressed = true;
    } else if (code === 'KeyM') {
      if (isDown && !event.repeat) this.mutePressed = true;
    }
    if (code.startsWith('Arrow')) event.preventDefault();
  }

  // Menu screens read and clear the edge triggers once a frame.
  takeConfirm() {
    const was = this.confirmPressed;
    this.confirmPressed = false;
    return was;
  }

  takePause() {
    const was = this.pausePressed;
    this.pausePressed = false;
    return was;
  }

  takeMute() {
    const was = this.mutePressed;
    this.mutePressed = false;
    return was;
  }
}
