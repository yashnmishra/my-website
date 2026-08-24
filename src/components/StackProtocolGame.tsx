import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Play, RotateCcw, Pause, Sparkles, Trophy, Boxes, Volume2, VolumeX } from 'lucide-react';
import {
  playHitSound,
  playExplosionSound,
  playClickSound,
  playVictorySound,
  playGameOverSound,
  isAudioMuted,
  toggleAudioMute,
} from '../utils/arcadeAudio';

type GameState = 'READY' | 'PLAYING' | 'PAUSED' | 'LINE_CLEAR' | 'GAMEOVER';
type PieceType = 'I' | 'O' | 'T' | 'S' | 'Z' | 'J' | 'L';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

interface Piece {
  type: PieceType;
  matrix: number[][];
  x: number;
  y: number;
  color: string;
}

const TETROMINOES: Record<PieceType, { matrix: number[][]; color: string }> = {
  I: {
    matrix: [
      [0, 0, 0, 0],
      [1, 1, 1, 1],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
    color: '#38BDF8', // Cyan
  },
  O: {
    matrix: [
      [1, 1],
      [1, 1],
    ],
    color: '#FFCC66', // Amber
  },
  T: {
    matrix: [
      [0, 1, 0],
      [1, 1, 1],
      [0, 0, 0],
    ],
    color: '#A78BFA', // Purple
  },
  S: {
    matrix: [
      [0, 1, 1],
      [1, 1, 0],
      [0, 0, 0],
    ],
    color: '#8AFF80', // Green
  },
  Z: {
    matrix: [
      [1, 1, 0],
      [0, 1, 1],
      [0, 0, 0],
    ],
    color: '#FF6B6B', // Red
  },
  J: {
    matrix: [
      [1, 0, 0],
      [1, 1, 1],
      [0, 0, 0],
    ],
    color: '#60A5FA', // Blue
  },
  L: {
    matrix: [
      [0, 0, 1],
      [1, 1, 1],
      [0, 0, 0],
    ],
    color: '#F97316', // Orange
  },
};

const COLS = 10;
const ROWS = 20;

export const StackProtocolGame: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // React state for HUD
  const [gameState, setGameState] = useState<GameState>('READY');
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [lines, setLines] = useState(0);
  const [highScore, setHighScore] = useState<number>(() => {
    const saved = localStorage.getItem('yash_stackprotocol_highscore');
    return saved ? parseInt(saved, 10) : 0;
  });
  const [isNewHigh, setIsNewHigh] = useState(false);
  const [combo, setCombo] = useState(0);
  const [muted, setMuted] = useState(isAudioMuted());
  const [systemMessage, setSystemMessage] = useState<string | null>(null);

  // Mutable Game Engine Refs
  const engineRef = useRef({
    state: 'READY' as GameState,
    board: Array.from({ length: ROWS }, () => Array(COLS).fill(0) as number[]),
    boardColors: Array.from({ length: ROWS }, () => Array(COLS).fill('') as string[]),
    bag: [] as PieceType[],
    activePiece: null as Piece | null,
    nextPiece: null as Piece | null,
    holdPiece: null as Piece | null,
    canHold: true,
    dropCounter: 0,
    dropInterval: 800, // ms per gravity step
    lastTime: 0,
    particles: [] as Particle[],
    score: 0,
    lines: 0,
    level: 1,
    combo: 0,
    backToBack: false,
    screenShake: 0,
    keys: { left: false, right: false, down: false },
  });

  const animFrameIdRef = useRef<number | null>(null);

  // Listen to sound change events
  useEffect(() => {
    const handleSoundChange = (e: Event) => {
      const customEvt = e as CustomEvent;
      if (typeof customEvt.detail?.isMuted === 'boolean') {
        setMuted(customEvt.detail.isMuted);
      }
    };
    window.addEventListener('arcade-sound-change', handleSoundChange);
    return () => {
      window.removeEventListener('arcade-sound-change', handleSoundChange);
    };
  }, []);

  // Particle explosion helper
  const spawnExplosion = (x: number, y: number, color: string, count = 8) => {
    const particles = engineRef.current.particles;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1 + Math.random() * 3;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color,
        size: Math.random() > 0.5 ? 3 : 2,
        life: 0,
        maxLife: 15 + Math.random() * 15,
      });
    }
  };

  // 7-Bag Randomizer
  const getNextFromBag = useCallback((): PieceType => {
    if (engineRef.current.bag.length === 0) {
      const types: PieceType[] = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];
      // Fisher-Yates shuffle
      for (let i = types.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [types[i], types[j]] = [types[j], types[i]];
      }
      engineRef.current.bag = types;
    }
    return engineRef.current.bag.pop()!;
  }, []);

  const createPiece = useCallback((type: PieceType): Piece => {
    const data = TETROMINOES[type];
    const matrix = data.matrix.map((row) => [...row]);
    const startX = Math.floor((COLS - matrix[0].length) / 2);
    return {
      type,
      matrix,
      x: startX,
      y: 0,
      color: data.color,
    };
  }, []);

  // Collision detection check
  const checkCollision = (piece: Piece, board: number[][], offsetX = 0, offsetY = 0): boolean => {
    const { matrix, x, y } = piece;
    for (let r = 0; r < matrix.length; r++) {
      for (let c = 0; c < matrix[r].length; c++) {
        if (matrix[r][c] !== 0) {
          const newX = x + c + offsetX;
          const newY = y + r + offsetY;

          if (newX < 0 || newX >= COLS || newY >= ROWS) {
            return true;
          }
          if (newY >= 0 && board[newY][newX] !== 0) {
            return true;
          }
        }
      }
    }
    return false;
  };

  // Calculate Ghost Piece Y position
  const getGhostY = (piece: Piece, board: number[][]): number => {
    let ghostY = piece.y;
    while (!checkCollision(piece, board, 0, ghostY - piece.y + 1)) {
      ghostY++;
    }
    return ghostY;
  };

  // Rotate Matrix
  const rotateMatrix = (matrix: number[][]): number[][] => {
    const N = matrix.length;
    const result = Array.from({ length: N }, () => Array(N).fill(0));
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        result[c][N - 1 - r] = matrix[r][c];
      }
    }
    return result;
  };

  // Rotate Active Piece with SRS Wall Kicks
  const rotateActivePiece = useCallback(() => {
    const engine = engineRef.current;
    if (!engine.activePiece || engine.state !== 'PLAYING') return;

    const rotatedMatrix = rotateMatrix(engine.activePiece.matrix);
    const testPiece: Piece = {
      ...engine.activePiece,
      matrix: rotatedMatrix,
    };

    // Kick offsets to test
    const kickOffsets = [
      [0, 0],
      [-1, 0],
      [1, 0],
      [0, -1],
      [-2, 0],
      [2, 0],
    ];

    for (const [dx, dy] of kickOffsets) {
      if (!checkCollision(testPiece, engine.board, dx, dy)) {
        engine.activePiece.matrix = rotatedMatrix;
        engine.activePiece.x += dx;
        engine.activePiece.y += dy;
        playHitSound();
        return;
      }
    }
  }, []);

  // Lock Active Piece into Board
  const lockPiece = useCallback(() => {
    const engine = engineRef.current;
    if (!engine.activePiece) return;

    const { matrix, x, y, color } = engine.activePiece;

    for (let r = 0; r < matrix.length; r++) {
      for (let c = 0; c < matrix[r].length; c++) {
        if (matrix[r][c] !== 0) {
          const boardY = y + r;
          const boardX = x + c;

          if (boardY < 0) {
            // Stack overflow at top spawn area -> Game Over
            engine.state = 'GAMEOVER';
            setGameState('GAMEOVER');
            playGameOverSound();
            return;
          }

          engine.board[boardY][boardX] = 1;
          engine.boardColors[boardY][boardX] = color;
        }
      }
    }

    playHitSound();

    // Check Completed Lines
    let linesCleared = 0;
    for (let r = ROWS - 1; r >= 0; r--) {
      if (engine.board[r].every((cell) => cell !== 0)) {
        // Line full!
        linesCleared++;
        for (let c = 0; c < COLS; c++) {
          spawnExplosion(310, 30 + r * 18, engine.boardColors[r][c] || '#8AFF80', 2);
        }
        engine.board.splice(r, 1);
        engine.boardColors.splice(r, 1);

        // Add empty row at top
        engine.board.unshift(Array(COLS).fill(0));
        engine.boardColors.unshift(Array(COLS).fill(''));

        r++; // Re-evaluate same row index
      }
    }

    if (linesCleared > 0) {
      engine.combo++;
      setCombo(engine.combo);
      engine.lines += linesCleared;
      setLines(engine.lines);

      // Score calculation
      const baseScores = [0, 100, 300, 500, 800];
      let gainedScore = baseScores[linesCleared] * engine.level;

      if (linesCleared === 4) {
        // Tetris Clear
        playVictorySound();
        if (engine.backToBack) {
          gainedScore = Math.floor(gainedScore * 1.5);
          setSystemMessage('BACK-TO-BACK TETRIS!');
        } else {
          setSystemMessage('SYSTEM OPTIMIZATION: TETRIS');
        }
        engine.backToBack = true;
      } else {
        playExplosionSound();
        engine.backToBack = false;
        if (linesCleared === 3) setSystemMessage('TRIPLE LINE CLEAR');
        else if (linesCleared === 2) setSystemMessage('DOUBLE LINE CLEAR');
        else setSystemMessage('LINE CLEAR');
      }

      // Combo bonus
      if (engine.combo > 1) {
        gainedScore += (engine.combo - 1) * 50 * engine.level;
      }

      engine.score += gainedScore;
      setScore(engine.score);

      // High score update
      if (engine.score > highScore) {
        setHighScore(engine.score);
        localStorage.setItem('yash_stackprotocol_highscore', engine.score.toString());
        setIsNewHigh(true);
      }

      // Level progression (every 10 lines)
      const nextLevel = Math.floor(engine.lines / 10) + 1;
      if (nextLevel !== engine.level) {
        engine.level = nextLevel;
        setLevel(nextLevel);
        engine.dropInterval = Math.max(100, 800 - (nextLevel - 1) * 70);
      }
    } else {
      engine.combo = 0;
      setCombo(0);
    }

    // Spawn Next Piece
    engine.canHold = true;
    engine.activePiece = engine.nextPiece;
    engine.nextPiece = createPiece(getNextFromBag());

    // Check if new active piece immediately collides (Stack Overflow)
    if (engine.activePiece && checkCollision(engine.activePiece, engine.board)) {
      engine.state = 'GAMEOVER';
      setGameState('GAMEOVER');
      playGameOverSound();
    }
  }, [createPiece, getNextFromBag, highScore]);

  // Hard Drop Piece
  const hardDrop = useCallback(() => {
    const engine = engineRef.current;
    if (!engine.activePiece || engine.state !== 'PLAYING') return;

    const ghostY = getGhostY(engine.activePiece, engine.board);
    const dropDistance = ghostY - engine.activePiece.y;
    engine.score += dropDistance * 2;
    setScore(engine.score);

    engine.activePiece.y = ghostY;
    lockPiece();
  }, [lockPiece]);

  // Hold Piece System
  const holdActivePiece = useCallback(() => {
    const engine = engineRef.current;
    if (!engine.activePiece || !engine.canHold || engine.state !== 'PLAYING') return;

    playHitSound();
    engine.canHold = false;

    const currentType = engine.activePiece.type;
    if (!engine.holdPiece) {
      engine.holdPiece = createPiece(currentType);
      engine.activePiece = engine.nextPiece;
      engine.nextPiece = createPiece(getNextFromBag());
    } else {
      const tempType = engine.holdPiece.type;
      engine.holdPiece = createPiece(currentType);
      engine.activePiece = createPiece(tempType);
    }
  }, [createPiece, getNextFromBag]);

  // Initialize level/game
  const initGame = useCallback(() => {
    engineRef.current.bag = [];
    const firstType = getNextFromBag();
    const secondType = getNextFromBag();

    engineRef.current = {
      state: 'PLAYING',
      board: Array.from({ length: ROWS }, () => Array(COLS).fill(0)),
      boardColors: Array.from({ length: ROWS }, () => Array(COLS).fill('')),
      bag: engineRef.current.bag,
      activePiece: createPiece(firstType),
      nextPiece: createPiece(secondType),
      holdPiece: null,
      canHold: true,
      dropCounter: 0,
      dropInterval: 800,
      lastTime: performance.now(),
      particles: [],
      score: 0,
      lines: 0,
      level: 1,
      combo: 0,
      backToBack: false,
      screenShake: 0,
      keys: { left: false, right: false, down: false },
    };

    setScore(0);
    setLines(0);
    setLevel(1);
    setCombo(0);
    setIsNewHigh(false);
    setSystemMessage('DATA STREAM CONNECTED');
    setGameState('PLAYING');
    playVictorySound();
  }, [createPiece, getNextFromBag]);

  const startGame = useCallback(() => {
    initGame();
  }, [initGame]);

  const pauseGame = () => {
    if (engineRef.current.state === 'PLAYING') {
      engineRef.current.state = 'PAUSED';
      setGameState('PAUSED');
    } else if (engineRef.current.state === 'PAUSED') {
      engineRef.current.state = 'PLAYING';
      setGameState('PLAYING');
    }
  };

  // Main Render & Game Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const loop = (now: number) => {
      const engine = engineRef.current;
      const deltaTime = now - engine.lastTime;
      engine.lastTime = now;

      const width = canvas.width;
      const height = canvas.height;

      // Handle Shake
      ctx.save();
      if (engine.screenShake > 0) {
        const shakeX = (Math.random() - 0.5) * engine.screenShake;
        const shakeY = (Math.random() - 0.5) * engine.screenShake;
        ctx.translate(shakeX, shakeY);
        engine.screenShake = Math.max(0, engine.screenShake - 0.5);
      }

      // 1. Clear background
      ctx.fillStyle = '#080808';
      ctx.fillRect(0, 0, width, height);

      // CRT Background Grid
      ctx.strokeStyle = 'rgba(42, 42, 42, 0.4)';
      ctx.lineWidth = 1;
      const bgGridSize = 24;
      for (let x = 0; x < width; x += bgGridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += bgGridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Playfield Layout Calculations (Center 10x20 Board)
      const tileSize = 18;
      const boardWidth = COLS * tileSize; // 180px
      const boardHeight = ROWS * tileSize; // 360px
      const boardX = Math.floor((width - boardWidth) / 2); // 220px
      const boardY = Math.floor((height - boardHeight) / 2); // 30px

      if (engine.state === 'PLAYING') {
        // Gravity Step Drop Counter
        engine.dropCounter += deltaTime;
        if (engine.dropCounter > engine.dropInterval) {
          engine.dropCounter = 0;
          if (engine.activePiece) {
            if (!checkCollision(engine.activePiece, engine.board, 0, 1)) {
              engine.activePiece.y += 1;
            } else {
              lockPiece();
            }
          }
        }
      }

      // 2. Render Board Outline & Grid
      ctx.fillStyle = '#0D0D0D';
      ctx.fillRect(boardX, boardY, boardWidth, boardHeight);
      ctx.strokeStyle = '#2A2A2A';
      ctx.lineWidth = 2;
      ctx.strokeRect(boardX, boardY, boardWidth, boardHeight);

      // Render Board Inner Grid Lines
      ctx.strokeStyle = 'rgba(42, 42, 42, 0.3)';
      ctx.lineWidth = 1;
      for (let c = 1; c < COLS; c++) {
        ctx.beginPath();
        ctx.moveTo(boardX + c * tileSize, boardY);
        ctx.lineTo(boardX + c * tileSize, boardY + boardHeight);
        ctx.stroke();
      }
      for (let r = 1; r < ROWS; r++) {
        ctx.beginPath();
        ctx.moveTo(boardX, boardY + r * tileSize);
        ctx.lineTo(boardX + boardWidth, boardY + r * tileSize);
        ctx.stroke();
      }

      // 3. Render Placed Matrix Blocks
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          if (engine.board[r][c] !== 0) {
            const bx = boardX + c * tileSize;
            const by = boardY + r * tileSize;
            const bColor = engine.boardColors[r][c] || '#8AFF80';

            ctx.fillStyle = bColor;
            ctx.shadowColor = bColor;
            ctx.shadowBlur = 4;
            ctx.fillRect(bx + 1, by + 1, tileSize - 2, tileSize - 2);

            ctx.fillStyle = '#080808';
            ctx.fillRect(bx + 4, by + 4, tileSize - 8, tileSize - 8);
            ctx.shadowBlur = 0;
          }
        }
      }

      // 4. Render Active Piece & Ghost Projection
      if (engine.activePiece && (engine.state === 'PLAYING' || engine.state === 'PAUSED')) {
        const { matrix, x, y, color } = engine.activePiece;

        // Render Ghost Projection
        const ghostY = getGhostY(engine.activePiece, engine.board);
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.5;
        ctx.globalAlpha = 0.35;

        for (let r = 0; r < matrix.length; r++) {
          for (let c = 0; c < matrix[r].length; c++) {
            if (matrix[r][c] !== 0) {
              const gx = boardX + (x + c) * tileSize;
              const gy = boardY + (ghostY + r) * tileSize;
              ctx.strokeRect(gx + 2, gy + 2, tileSize - 4, tileSize - 4);
            }
          }
        }
        ctx.globalAlpha = 1.0;

        // Render Active Falling Piece
        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 8;

        for (let r = 0; r < matrix.length; r++) {
          for (let c = 0; c < matrix[r].length; c++) {
            if (matrix[r][c] !== 0) {
              const px = boardX + (x + c) * tileSize;
              const py = boardY + (y + r) * tileSize;
              if (py >= boardY) {
                ctx.fillRect(px + 1, py + 1, tileSize - 2, tileSize - 2);
                ctx.fillStyle = '#080808';
                ctx.fillRect(px + 4, py + 4, tileSize - 8, tileSize - 8);
                ctx.fillStyle = color;
              }
            }
          }
        }
        ctx.shadowBlur = 0;
      }

      // 5. Render Left Side Panel (HOLD Box & System Diagnostics)
      const leftPanelX = 25;
      const leftPanelY = 30;
      const sideBoxW = 160;
      const sideBoxH = 100;

      // HOLD Box
      ctx.fillStyle = '#0D0D0D';
      ctx.fillRect(leftPanelX, leftPanelY, sideBoxW, sideBoxH);
      ctx.strokeStyle = '#2A2A2A';
      ctx.lineWidth = 1;
      ctx.strokeRect(leftPanelX, leftPanelY, sideBoxW, sideBoxH);

      ctx.fillStyle = '#777777';
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillText('[ HOLD PIECE ] (C)', leftPanelX + 12, leftPanelY + 18);

      if (engine.holdPiece) {
        const { matrix, color } = engine.holdPiece;
        const hTile = 14;
        const hOffX = leftPanelX + (sideBoxW - matrix[0].length * hTile) / 2;
        const hOffY = leftPanelY + 32;

        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 6;
        for (let r = 0; r < matrix.length; r++) {
          for (let c = 0; c < matrix[r].length; c++) {
            if (matrix[r][c] !== 0) {
              ctx.fillRect(hOffX + c * hTile + 1, hOffY + r * hTile + 1, hTile - 2, hTile - 2);
            }
          }
        }
        ctx.shadowBlur = 0;
      }

      // Left Panel System Diagnostics Box
      const diagY = leftPanelY + 120;
      const diagH = 240;
      ctx.fillStyle = '#0D0D0D';
      ctx.fillRect(leftPanelX, diagY, sideBoxW, diagH);
      ctx.strokeStyle = '#2A2A2A';
      ctx.strokeRect(leftPanelX, diagY, sideBoxW, diagH);

      ctx.fillStyle = '#8AFF80';
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillText('SYS_DIAGNOSTICS', leftPanelX + 12, diagY + 20);

      // System Load Status Calculation
      const currentLoad = Math.min(99, Math.floor((engine.lines / 50) * 100) + 18);
      const loadColor = currentLoad > 85 ? '#FF6B6B' : currentLoad > 55 ? '#FFCC66' : '#8AFF80';

      ctx.fillStyle = '#777777';
      ctx.fillText('STACK LOAD:', leftPanelX + 12, diagY + 45);
      ctx.fillStyle = loadColor;
      ctx.fillText(`${currentLoad}%`, leftPanelX + 90, diagY + 45);

      // Load progress bar
      ctx.fillStyle = '#1A1A1A';
      ctx.fillRect(leftPanelX + 12, diagY + 55, 136, 8);
      ctx.fillStyle = loadColor;
      ctx.fillRect(leftPanelX + 12, diagY + 55, (136 * currentLoad) / 100, 8);

      ctx.fillStyle = '#777777';
      ctx.fillText('STREAM: ONLINE', leftPanelX + 12, diagY + 85);

      if (combo > 1) {
        ctx.fillStyle = '#38BDF8';
        ctx.font = '11px "JetBrains Mono", monospace';
        ctx.fillText(`COMBO x${combo}`, leftPanelX + 12, diagY + 115);
      }

      if (systemMessage) {
        ctx.fillStyle = '#FFCC66';
        ctx.font = '9px "JetBrains Mono", monospace';
        ctx.fillText(systemMessage, leftPanelX + 12, diagY + 155);
      }

      // 6. Render Right Side Panel (NEXT Box & Stats)
      const rightPanelX = 435;
      const rightPanelY = 30;

      // NEXT Box
      ctx.fillStyle = '#0D0D0D';
      ctx.fillRect(rightPanelX, rightPanelY, sideBoxW, sideBoxH);
      ctx.strokeStyle = '#2A2A2A';
      ctx.strokeRect(rightPanelX, rightPanelY, sideBoxW, sideBoxH);

      ctx.fillStyle = '#777777';
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillText('[ NEXT PIECE ]', rightPanelX + 12, rightPanelY + 18);

      if (engine.nextPiece) {
        const { matrix, color } = engine.nextPiece;
        const nTile = 14;
        const nOffX = rightPanelX + (sideBoxW - matrix[0].length * nTile) / 2;
        const nOffY = rightPanelY + 32;

        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 6;
        for (let r = 0; r < matrix.length; r++) {
          for (let c = 0; c < matrix[r].length; c++) {
            if (matrix[r][c] !== 0) {
              ctx.fillRect(nOffX + c * nTile + 1, nOffY + r * nTile + 1, nTile - 2, nTile - 2);
            }
          }
        }
        ctx.shadowBlur = 0;
      }

      // Right Stats Box
      const statsY = rightPanelY + 120;
      ctx.fillStyle = '#0D0D0D';
      ctx.fillRect(rightPanelX, statsY, sideBoxW, diagH);
      ctx.strokeStyle = '#2A2A2A';
      ctx.strokeRect(rightPanelX, statsY, sideBoxW, diagH);

      ctx.fillStyle = '#777777';
      ctx.font = '10px "JetBrains Mono", monospace';

      ctx.fillText('SCORE', rightPanelX + 12, statsY + 24);
      ctx.fillStyle = '#8AFF80';
      ctx.font = '14px "JetBrains Mono", monospace';
      ctx.fillText(score.toString().padStart(6, '0'), rightPanelX + 12, statsY + 44);

      ctx.fillStyle = '#777777';
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillText('LEVEL', rightPanelX + 12, statsY + 75);
      ctx.fillStyle = '#FFCC66';
      ctx.font = '14px "JetBrains Mono", monospace';
      ctx.fillText(level.toString().padStart(2, '0'), rightPanelX + 12, statsY + 95);

      ctx.fillStyle = '#777777';
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillText('LINES CLEARED', rightPanelX + 12, statsY + 126);
      ctx.fillStyle = '#38BDF8';
      ctx.font = '14px "JetBrains Mono", monospace';
      ctx.fillText(lines.toString().padStart(3, '0'), rightPanelX + 12, statsY + 146);

      ctx.fillStyle = '#777777';
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillText('HIGH SCORE', rightPanelX + 12, statsY + 177);
      ctx.fillStyle = '#FFCC66';
      ctx.font = '12px "JetBrains Mono", monospace';
      ctx.fillText(highScore.toString().padStart(6, '0'), rightPanelX + 12, statsY + 195);

      // 7. Render Particles
      for (const pt of engine.particles) {
        const alpha = 1 - pt.life / pt.maxLife;
        ctx.fillStyle = pt.color;
        ctx.globalAlpha = alpha;
        ctx.fillRect(pt.x, pt.y, pt.size, pt.size);
      }
      ctx.globalAlpha = 1.0;

      ctx.restore();
      animFrameIdRef.current = requestAnimationFrame(loop);
    };

    animFrameIdRef.current = requestAnimationFrame(loop);

    return () => {
      if (animFrameIdRef.current) {
        cancelAnimationFrame(animFrameIdRef.current);
      }
    };
  }, [highScore, lockPiece, combo, systemMessage, score, level, lines]);

  // Move active piece horizontally
  const movePiece = (dx: number) => {
    const engine = engineRef.current;
    if (!engine.activePiece || engine.state !== 'PLAYING') return;

    if (!checkCollision(engine.activePiece, engine.board, dx, 0)) {
      engine.activePiece.x += dx;
      playClickSound();
    }
  };

  // Soft Drop
  const softDrop = () => {
    const engine = engineRef.current;
    if (!engine.activePiece || engine.state !== 'PLAYING') return;

    if (!checkCollision(engine.activePiece, engine.board, 0, 1)) {
      engine.activePiece.y += 1;
      engine.score += 1;
      setScore(engine.score);
    } else {
      lockPiece();
    }
  };

  // Keyboard Event Handlers
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;

      const state = engineRef.current.state;

      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        if (state === 'PLAYING') {
          e.preventDefault();
          movePiece(-1);
        }
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        if (state === 'PLAYING') {
          e.preventDefault();
          movePiece(1);
        }
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        if (state === 'PLAYING') {
          e.preventDefault();
          softDrop();
        }
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        if (state === 'PLAYING') {
          e.preventDefault();
          rotateActivePiece();
        }
      } else if (e.key === ' ' || e.code === 'Space') {
        if (state === 'PLAYING') {
          e.preventDefault();
          hardDrop();
        } else if (state === 'READY' || state === 'GAMEOVER') {
          e.preventDefault();
          startGame();
        }
      } else if (e.key === 'c' || e.key === 'C') {
        if (state === 'PLAYING') {
          e.preventDefault();
          holdActivePiece();
        }
      } else if (e.key === 'p' || e.key === 'P') {
        if (state === 'PLAYING' || state === 'PAUSED') {
          e.preventDefault();
          pauseGame();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [hardDrop, holdActivePiece, rotateActivePiece, startGame]);

  return (
    <div className="w-full flex flex-col items-center select-none font-mono">
      {/* Game Header HUD Bar */}
      <div className="w-full max-w-[650px] bg-[#0D0D0D] border border-[#2A2A2A] border-b-0 rounded-t-md p-3 flex items-center justify-between text-xs sm:text-sm text-[#E6E6E6]">
        {/* Score & Lines */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="text-[#777777]">SCORE:</span>
            <span className="text-[#8AFF80] font-bold tracking-wider text-glow-green">
              {score.toString().padStart(6, '0')}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-[#777777]">LINES:</span>
            <span className="text-[#38BDF8] font-bold">{lines}</span>
          </div>
        </div>

        {/* Level & High Score */}
        <div className="flex items-center gap-4">
          {combo > 1 && (
            <span className="text-[#38BDF8] text-xs font-bold animate-bounce">
              {combo}x COMBO
            </span>
          )}

          <div className="hidden xs:flex items-center gap-1">
            <Trophy size={13} className="text-[#FFCC66]" />
            <span className="text-[#777777]">HIGH:</span>
            <span className="text-[#FFCC66] font-semibold">
              {highScore.toString().padStart(6, '0')}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <span className="text-[#777777]">LEVEL:</span>
            <span className="text-[#8AFF80] font-bold">{level.toString().padStart(2, '0')}</span>
          </div>

          <button
            onClick={() => setMuted(toggleAudioMute())}
            className="text-[#777777] hover:text-[#8AFF80] transition-colors p-1 cursor-pointer"
            title="Toggle Sound (M key)"
          >
            {muted ? <VolumeX size={15} className="text-[#FF6B6B]" /> : <Volume2 size={15} className="text-[#8AFF80]" />}
          </button>
        </div>
      </div>

      {/* Main Canvas Viewport */}
      <div className="relative w-full max-w-[650px] aspect-[1.4/1] bg-[#080808] border border-[#2A2A2A] overflow-hidden flex items-center justify-center">
        <canvas
          ref={canvasRef}
          width={620}
          height={420}
          className="w-full h-full object-contain block"
        />

        {/* READY Overlay Screen */}
        {gameState === 'READY' && (
          <div className="absolute inset-0 bg-[#080808]/90 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-center space-y-5 border border-[#2A2A2A]">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 text-[11px] text-[#8AFF80] border border-[#8AFF80]/30 bg-[#8AFF80]/10 px-2.5 py-0.5 rounded uppercase tracking-wider">
                <Boxes size={13} />
                <span>ARCADE MODULE 04</span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-[#8AFF80] uppercase tracking-wider text-glow-green">
                STACK PROTOCOL
              </h2>
              <p className="text-xs sm:text-sm text-[#777777] max-w-sm">
                Organize incoming data structure blocks in system memory, clear completed rows, and prevent stack overflow!
              </p>
            </div>

            <div className="space-y-3">
              <button
                onClick={startGame}
                className="px-6 py-3 rounded bg-[#8AFF80]/15 hover:bg-[#8AFF80]/25 border border-[#8AFF80] text-[#8AFF80] font-mono text-sm font-bold flex items-center gap-2 transition-all cursor-pointer shadow-[0_0_15px_rgba(138,255,128,0.2)] mx-auto group"
              >
                <Play size={18} className="fill-[#8AFF80] group-hover:scale-110 transition-transform" />
                <span>[ CONNECT DATA STREAM ]</span>
              </button>

              <div className="text-[11px] text-[#777777]">
                Or press <span className="text-[#FFCC66] font-bold">SPACE</span> to launch
              </div>
            </div>

            <div className="pt-2 border-t border-[#2A2A2A] w-full max-w-xs grid grid-cols-2 gap-2 text-[11px] text-[#E6E6E6]">
              <div>
                <span className="text-[#777777]">Move:</span> <kbd className="text-[#8AFF80]">← →</kbd> / <kbd className="text-[#8AFF80]">A D</kbd>
              </div>
              <div>
                <span className="text-[#777777]">Rotate:</span> <kbd className="text-[#FFCC66]">↑</kbd> / <kbd className="text-[#FFCC66]">W</kbd>
              </div>
              <div>
                <span className="text-[#777777]">Hard Drop:</span> <kbd className="text-[#FFCC66]">SPACE</kbd>
              </div>
              <div>
                <span className="text-[#777777]">Hold:</span> <kbd className="text-[#38BDF8]">C</kbd>
              </div>
            </div>
          </div>
        )}

        {/* PAUSED Overlay Screen */}
        {gameState === 'PAUSED' && (
          <div className="absolute inset-0 bg-[#080808]/85 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-center space-y-4">
            <div className="text-xl sm:text-2xl font-bold text-[#FFCC66] tracking-wider border-b border-[#FFCC66]/40 pb-2">
              [ SYSTEM PAUSED ]
            </div>
            <p className="text-xs text-[#777777]">Press P to resume operation</p>
            <button
              onClick={pauseGame}
              className="px-4 py-2 rounded bg-[#2A2A2A] hover:bg-[#333] border border-[#5FAF5F] text-[#8AFF80] text-xs cursor-pointer flex items-center gap-1.5"
            >
              <Pause size={14} />
              <span>RESUME GAME</span>
            </button>
          </div>
        )}

        {/* STACK OVERFLOW / GAMEOVER Overlay Screen */}
        {gameState === 'GAMEOVER' && (
          <div className="absolute inset-0 bg-[#080808]/95 flex flex-col items-center justify-center p-6 text-center space-y-4 border border-[#FF6B6B]/40">
            <div className="text-2xl sm:text-3xl font-extrabold text-[#FF6B6B] uppercase tracking-wider">
              STACK OVERFLOW
            </div>
            <div className="space-y-1 text-xs sm:text-sm text-[#777777]">
              <div>FINAL SCORE: <strong className="text-[#E6E6E6]">{score}</strong></div>
              <div>LINES CLEARED: <strong className="text-[#38BDF8]">{lines}</strong></div>
              <div>LEVEL REACHED: <strong className="text-[#FFCC66]">{level}</strong></div>
              {isNewHigh && (
                <div className="text-[#8AFF80] font-bold pt-1 flex items-center justify-center gap-1">
                  <Sparkles size={14} /> ★ NEW HIGH SCORE ★
                </div>
              )}
            </div>

            <button
              onClick={startGame}
              className="px-5 py-2.5 rounded bg-[#FF6B6B]/15 hover:bg-[#FF6B6B]/25 border border-[#FF6B6B] text-[#FF6B6B] font-mono text-xs font-bold flex items-center gap-2 transition-all cursor-pointer"
            >
              <RotateCcw size={15} />
              <span>[ PURGE & REBOOT ]</span>
            </button>
          </div>
        )}
      </div>

      {/* Controls Bar & Mobile Touch Buttons */}
      <div className="w-full max-w-[650px] bg-[#0D0D0D] border border-[#2A2A2A] border-t-0 rounded-b-md p-3 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        {/* Onscreen Mobile Touch Control Action Bar */}
        <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto justify-center">
          <button
            onClick={() => movePiece(-1)}
            className="px-3 py-1.5 bg-[#1A1A1A] hover:bg-[#252525] border border-[#2A2A2A] rounded text-[#E6E6E6] active:border-[#8AFF80] font-bold cursor-pointer"
          >
            ◀ LEFT
          </button>

          <button
            onClick={rotateActivePiece}
            className="px-3 py-1.5 bg-[#FFCC66]/10 hover:bg-[#FFCC66]/20 border border-[#FFCC66]/40 rounded text-[#FFCC66] font-bold cursor-pointer"
          >
            ↻ ROTATE
          </button>

          <button
            onClick={() => movePiece(1)}
            className="px-3 py-1.5 bg-[#1A1A1A] hover:bg-[#252525] border border-[#2A2A2A] rounded text-[#E6E6E6] active:border-[#8AFF80] font-bold cursor-pointer"
          >
            RIGHT ▶
          </button>

          <button
            onClick={holdActivePiece}
            className="px-3 py-1.5 bg-[#38BDF8]/10 hover:bg-[#38BDF8]/20 border border-[#38BDF8]/40 rounded text-[#38BDF8] font-bold cursor-pointer"
          >
            HOLD (C)
          </button>

          <button
            onClick={hardDrop}
            className="px-3 py-1.5 bg-[#8AFF80]/15 hover:bg-[#8AFF80]/25 border border-[#8AFF80]/50 rounded text-[#8AFF80] font-bold cursor-pointer"
          >
            ⚡ HARD DROP
          </button>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {gameState === 'PLAYING' && (
            <button
              onClick={pauseGame}
              className="px-3 py-1.5 bg-[#121212] hover:bg-[#1A1A1A] border border-[#2A2A2A] rounded text-[#777777] hover:text-[#E6E6E6] transition-all cursor-pointer flex items-center gap-1 text-xs"
            >
              <Pause size={13} />
              <span>PAUSE (P)</span>
            </button>
          )}

          {(gameState === 'PLAYING' || gameState === 'PAUSED') && (
            <button
              onClick={startGame}
              className="px-3 py-1.5 bg-[#121212] hover:bg-[#1A1A1A] border border-[#2A2A2A] rounded text-[#777777] hover:text-[#FF6B6B] transition-all cursor-pointer flex items-center gap-1 text-xs"
            >
              <RotateCcw size={13} />
              <span>RESET</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
