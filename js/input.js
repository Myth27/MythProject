class InputManager {
    constructor() {
        this.keys = {};
        
        this.PLAYER1_CONTROLS = {
            MOVE_LEFT: 'KeyA',
            MOVE_RIGHT: 'KeyD',
            MOVE_UP: 'KeyW',
            MOVE_DOWN: 'KeyS',
            ATTACK: 'KeyJ',
            DEFEND: 'KeyK'
        };
        
        this.PLAYER2_CONTROLS = {
            MOVE_LEFT: 'ArrowLeft',
            MOVE_RIGHT: 'ArrowRight',
            MOVE_UP: 'ArrowUp',
            MOVE_DOWN: 'ArrowDown',
            ATTACK: 'Digit1',
            DEFEND: 'Digit2'
        };
        
        this.setupListeners();
    }
    
    setupListeners() {
        window.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
            
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
                e.preventDefault();
            }
        });
        
        window.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });
    }
    
    isPressed(code) {
        return this.keys[code] === true;
    }
    
    getPlayer1Input() {
        return {
            left: this.isPressed(this.PLAYER1_CONTROLS.MOVE_LEFT),
            right: this.isPressed(this.PLAYER1_CONTROLS.MOVE_RIGHT),
            up: this.isPressed(this.PLAYER1_CONTROLS.MOVE_UP),
            down: this.isPressed(this.PLAYER1_CONTROLS.MOVE_DOWN),
            attack: this.isPressed(this.PLAYER1_CONTROLS.ATTACK),
            defend: this.isPressed(this.PLAYER1_CONTROLS.DEFEND)
        };
    }
    
    getPlayer2Input() {
        return {
            left: this.isPressed(this.PLAYER2_CONTROLS.MOVE_LEFT),
            right: this.isPressed(this.PLAYER2_CONTROLS.MOVE_RIGHT),
            up: this.isPressed(this.PLAYER2_CONTROLS.MOVE_UP),
            down: this.isPressed(this.PLAYER2_CONTROLS.MOVE_DOWN),
            attack: this.isPressed(this.PLAYER2_CONTROLS.ATTACK),
            defend: this.isPressed(this.PLAYER2_CONTROLS.DEFEND)
        };
    }
    
    reset() {
        this.keys = {};
    }
}
