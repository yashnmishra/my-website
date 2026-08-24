import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Play, RotateCcw, Sparkles, Trophy, Zap, Volume2, VolumeX } from 'lucide-react';
import {
  playPelletSound,
  playPowerupSound,
  playEatGhostSound,
  playExplosionSound,
  playVictorySound,
  playGameOverSound,
  isAudioMuted,
  toggleAudioMute,
} from '../utils/arcadeAudio';

type GameState = 'READY' | 'PLAYING' | 'PAUSED' | 'LEVEL_COMPLETE' | 'GAMEOVER';
type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT' | 'NONE';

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

interface Enemy {
  id: string;
  name: 'TRACE' | 'FIREWALL' | 'MALWARE' | 'PROCESS';
  x: number; // pixel x
  y: number; // pixel y
  tileX: number;
  tileY: number;
  targetTileX: number;
  targetTileY: number;
  moveProgress: number; // 0 to 1
  dir: Direction;
  speed: number;
  color: string;
  isEaten: boolean;
  sprite: number[][];
}

// 19 cols x 15 rows Grid
// 1 = Wall, 0 = Data Packet, 2 = System Override Node, 3 = Empty Corridor, 4 = Ghost House
const MAZE_GRID = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 2, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 2, 1],
  [1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1],
  [1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1],
  [1, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1],
  [1, 1, 1, 1, 0, 1, 1, 3, 4, 3, 1, 1, 0, 1, 1, 1, 1, 1, 1],
  [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1],
  [1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
  [1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 2, 1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 1, 0, 1, 2, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
];

// Pixel matrices (8x8)
const PLAYER_NODE_SPRITE = [
  [0, 0, 1, 1, 1, 1, 0, 0],
  [0, 1, 1, 1, 1, 1, 1, 0],
  [1, 1, 0, 1, 1, 0, 1, 1],
  [1, 1, 1, 1, 1, 1, 1, 1],
  [1, 1, 1, 1, 1, 1, 1, 1],
  [1, 1, 0, 0, 0, 0, 1, 1],
  [0, 1, 1, 0, 0, 1, 1, 0],
  [0, 0, 1, 1, 1, 1, 0, 0],
];

const TRACE_SPRITE = [
  [0, 1, 1, 1, 1, 1, 1, 0],
  [1, 1, 1, 1, 1, 1, 1, 1],
  [1, 0, 1, 1, 0, 1, 1, 1],
  [1, 1, 1, 1, 1, 1, 1, 1],
  [1, 1, 1, 1, 1, 1, 1, 1],
  [1, 1, 1, 1, 1, 1, 1, 1],
  [1, 1, 0, 1, 1, 0, 1, 1],
  [1, 0, 0, 1, 1, 0, 0, 1],
];

const FIREWALL_SPRITE = [
  [1, 1, 1, 1, 1, 1, 1, 1],
  [1, 0, 0, 1, 1, 0, 0, 1],
  [1, 1, 1, 1, 1, 1, 1, 1],
  [1, 1, 0, 0, 0, 0, 1, 1],
  [1, 1, 1, 1, 1, 1, 1, 1],
  [1, 0, 1, 1, 1, 1, 0, 1],
  [1, 0, 0, 1, 1, 0, 0, 1],
  [1, 1, 1, 1, 1, 1, 1, 1],
];

const MALWARE_SPRITE = [
  [0, 0, 1, 0, 0, 1, 0, 0],
  [0, 1, 1, 1, 1, 1, 1, 0],
  [1, 1, 0, 1, 1, 0, 1, 1],
  [1, 1, 1, 1, 1, 1, 1, 1],
  [1, 0, 1, 1, 1, 1, 0, 1],
  [1, 1, 1, 0, 0, 1, 1, 1],
  [0, 1, 0, 1, 1, 0, 1, 0],
  [1, 0, 0, 0, 0, 0, 0, 1],
];

const PROCESS_SPRITE = [
  [0, 1, 1, 1, 1, 1, 1, 0],
  [1, 1, 0, 1, 1, 0, 1, 1],
  [1, 0, 1, 1, 1, 1, 0, 1],
  [1, 1, 1, 1, 1, 1, 1, 1],
  [1, 1, 1, 0, 0, 1, 1, 1],
  [1, 0, 1, 1, 1, 1, 0, 1],
  [1, 1, 0, 1, 1, 0, 1, 1],
  [0, 1, 1, 1, 1, 1, 1, 0],
];

export const DataMazeGame: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // React state for HUD
  const [gameState, setGameState] = useState<GameState>('READY');
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [level, setLevel] = useState(1);
  const [highScore, setHighScore] = useState<number>(() => {
    const saved = localStorage.getItem('yash_datamaze_highscore');
    return saved ? parseInt(saved, 10) : 0;
  });
  const [isNewHigh, setIsNewHigh] = useState(false);
  const [overrideTimer, setOverrideTimer] = useState(0);
  const [muted, setMuted] = useState(isAudioMuted());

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

  // Game Engine Mutable State
  const engineRef = useRef({
    state: 'READY' as GameState,
    grid: MAZE_GRID.map((row) => [...row]),
    totalPackets: 0,
    remainingPackets: 0,
    tileSize: 28,
    // Player
    playerTileX: 9,
    playerTileY: 11,
    playerX: 9 * 28,
    playerY: 11 * 28,
    playerDir: 'NONE' as Direction,
    nextDir: 'NONE' as Direction,
    playerSpeed: 0.12, // grid interpolation speed per step
    moveProgress: 0,
    // Power-up Override
    isOverride: false,
    overrideEndTime: 0,
    // Enemies
    enemies: [] as Enemy[],
    particles: [] as Particle[],
    score: 0,
    lives: 3,
    level: 1,
    screenShake: 0,
  });

  const animFrameIdRef = useRef<number | null>(null);

  // Helper to draw pixel sprite matrix
  const drawSprite = (
    ctx: CanvasRenderingContext2D,
    matrix: number[][],
    x: number,
    y: number,
    width: number,
    height: number,
    color: string
  ) => {
    const rows = matrix.length;
    const cols = matrix[0].length;
    const pixelW = width / cols;
    const pixelH = height / rows;

    ctx.fillStyle = color;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (matrix[r][c] === 1) {
          ctx.fillRect(
            Math.round(x + c * pixelW),
            Math.round(y + r * pixelH),
            Math.ceil(pixelW),
            Math.ceil(pixelH)
          );
        }
      }
    }
  };

  // Helper for explosion particles
  const spawnExplosion = (x: number, y: number, color: string, count = 10) => {
    const particles = engineRef.current.particles;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.8 + Math.random() * 3;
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

  // Initialize fresh maze level
  const initLevel = useCallback((lvl: number, keepScoreLives = false) => {
    const newGrid = MAZE_GRID.map((row) => [...row]);
    let packetCount = 0;
    for (let r = 0; r < newGrid.length; r++) {
      for (let c = 0; c < newGrid[r].length; c++) {
        if (newGrid[r][c] === 0 || newGrid[r][c] === 2) {
          packetCount++;
        }
      }
    }

    const baseSpeed = 0.08 + Math.min(0.06, (lvl - 1) * 0.015);

    const initialEnemies: Enemy[] = [
      {
        id: 'trace',
        name: 'TRACE',
        x: 9 * 28,
        y: 6 * 28,
        tileX: 9,
        tileY: 6,
        targetTileX: 9,
        targetTileY: 6,
        moveProgress: 0,
        dir: 'UP',
        speed: baseSpeed * 0.95,
        color: '#FF6B6B',
        isEaten: false,
        sprite: TRACE_SPRITE,
      },
      {
        id: 'firewall',
        name: 'FIREWALL',
        x: 8 * 28,
        y: 7 * 28,
        tileX: 8,
        tileY: 7,
        targetTileX: 8,
        targetTileY: 7,
        moveProgress: 0,
        dir: 'LEFT',
        speed: baseSpeed * 0.9,
        color: '#FFCC66',
        isEaten: false,
        sprite: FIREWALL_SPRITE,
      },
      {
        id: 'malware',
        name: 'MALWARE',
        x: 10 * 28,
        y: 7 * 28,
        tileX: 10,
        tileY: 7,
        targetTileX: 10,
        targetTileY: 7,
        moveProgress: 0,
        dir: 'RIGHT',
        speed: baseSpeed * 1.05,
        color: '#A78BFA',
        isEaten: false,
        sprite: MALWARE_SPRITE,
      },
      {
        id: 'process',
        name: 'PROCESS',
        x: 9 * 28,
        y: 8 * 28,
        tileX: 9,
        tileY: 8,
        targetTileX: 9,
        targetTileY: 8,
        moveProgress: 0,
        dir: 'DOWN',
        speed: baseSpeed * 0.85,
        color: '#38BDF8',
        isEaten: false,
        sprite: PROCESS_SPRITE,
      },
    ];

    const currentScore = keepScoreLives ? engineRef.current.score : 0;
    const currentLives = keepScoreLives ? engineRef.current.lives : 3;

    engineRef.current = {
      state: 'PLAYING',
      grid: newGrid,
      totalPackets: packetCount,
      remainingPackets: packetCount,
      tileSize: 28,
      playerTileX: 9,
      playerTileY: 11,
      playerX: 9 * 28,
      playerY: 11 * 28,
      playerDir: 'NONE',
      nextDir: 'NONE',
      playerSpeed: 0.12,
      moveProgress: 0,
      isOverride: false,
      overrideEndTime: 0,
      enemies: initialEnemies,
      particles: [],
      score: currentScore,
      lives: currentLives,
      level: lvl,
      screenShake: 0,
    };

    if (!keepScoreLives) {
      setScore(0);
      setLives(3);
      setIsNewHigh(false);
      playVictorySound();
    }
    setLevel(lvl);
    setOverrideTimer(0);
    setGameState('PLAYING');
  }, []);

  const startGame = useCallback(() => {
    initLevel(1, false);
  }, [initLevel]);

  const pauseGame = () => {
    if (engineRef.current.state === 'PLAYING') {
      engineRef.current.state = 'PAUSED';
      setGameState('PAUSED');
    } else if (engineRef.current.state === 'PAUSED') {
      engineRef.current.state = 'PLAYING';
      setGameState('PLAYING');
    }
  };

  // Helper to check valid tile walkability
  const isWalkable = (grid: number[][], r: number, c: number) => {
    if (r < 0 || r >= grid.length || c < 0 || c >= grid[0].length) return false;
    return grid[r][c] !== 1; // 1 is wall
  };

  // Helper to get next tile given direction
  const getNextTile = (tx: number, ty: number, dir: Direction) => {
    let nX = tx;
    let nY = ty;
    if (dir === 'UP') nY -= 1;
    if (dir === 'DOWN') nY += 1;
    if (dir === 'LEFT') nX -= 1;
    if (dir === 'RIGHT') nX += 1;
    return { nX, nY };
  };

  // AI Direction Chooser for Enemies
  const chooseEnemyDirection = (enemy: Enemy, grid: number[][], playerTileX: number, playerTileY: number, isOverride: boolean): Direction => {
    const directions: Direction[] = ['UP', 'DOWN', 'LEFT', 'RIGHT'];
    const validDirs: Direction[] = [];

    // Opposite directions to prevent immediate 180 flip unless stuck
    const oppositeDir: Record<Direction, Direction> = {
      UP: 'DOWN',
      DOWN: 'UP',
      LEFT: 'RIGHT',
      RIGHT: 'LEFT',
      NONE: 'NONE',
    };

    for (const d of directions) {
      const { nX, nY } = getNextTile(enemy.tileX, enemy.tileY, d);
      if (isWalkable(grid, nY, nX)) {
        validDirs.push(d);
      }
    }

    if (validDirs.length === 0) return 'NONE';
    if (validDirs.length === 1) return validDirs[0];

    // Filter out 180 turn if other options exist
    const nonReverseDirs = validDirs.filter((d) => d !== oppositeDir[enemy.dir]);
    const choices = nonReverseDirs.length > 0 ? nonReverseDirs : validDirs;

    if (enemy.name === 'PROCESS' || isOverride) {
      // Random choice
      return choices[Math.floor(Math.random() * choices.length)];
    }

    // Target-based choice
    let bestDir = choices[0];
    let bestDist = isOverride ? -Infinity : Infinity;

    for (const d of choices) {
      const { nX, nY } = getNextTile(enemy.tileX, enemy.tileY, d);
      const dist = Math.abs(nX - playerTileX) + Math.abs(nY - playerTileY);

      if (isOverride) {
        // Run away from player
        if (dist > bestDist) {
          bestDist = dist;
          bestDir = d;
        }
      } else {
        // Chase player
        if (dist < bestDist) {
          bestDist = dist;
          bestDir = d;
        }
      }
    }

    return bestDir;
  };

  // Main Canvas Render & Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const loop = (now: number) => {
      const engine = engineRef.current;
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

      const rows = engine.grid.length;
      const cols = engine.grid[0].length;
      const tileW = width / cols;
      const tileH = height / rows;

      // 2. Render Maze Grid (Walls, Data Packets, Override Nodes)
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const val = engine.grid[r][c];
          const x = c * tileW;
          const y = r * tileH;

          if (val === 1) {
            // Wall block with retro cyber border
            ctx.fillStyle = '#0D0D0D';
            ctx.fillRect(x, y, tileW, tileH);
            ctx.strokeStyle = '#2A2A2A';
            ctx.lineWidth = 1;
            ctx.strokeRect(x + 1, y + 1, tileW - 2, tileH - 2);

            // Subtle inner glow line for terminal aesthetic
            ctx.strokeStyle = '#5FAF5F/20';
            ctx.strokeRect(x + 3, y + 3, tileW - 6, tileH - 6);
          } else if (val === 0) {
            // Small Data Packet Dot
            ctx.fillStyle = '#FFCC66';
            ctx.shadowColor = '#FFCC66';
            ctx.shadowBlur = 4;
            ctx.fillRect(x + tileW / 2 - 2.5, y + tileH / 2 - 2.5, 5, 5);
            ctx.shadowBlur = 0;
          } else if (val === 2) {
            // System Override Power-Up Node (pulsing cyan square)
            ctx.fillStyle = '#38BDF8';
            ctx.shadowColor = '#38BDF8';
            ctx.shadowBlur = 8;
            const pulse = Math.sin(now * 0.008) * 2;
            const size = 9 + pulse;
            ctx.fillRect(x + tileW / 2 - size / 2, y + tileH / 2 - size / 2, size, size);
            ctx.shadowBlur = 0;
          }
        }
      }

      if (engine.state === 'PLAYING') {
        // 3. Update Override Mode Timer
        if (engine.isOverride) {
          const remaining = Math.max(0, Math.ceil((engine.overrideEndTime - now) / 1000));
          setOverrideTimer(remaining);
          if (now >= engine.overrideEndTime) {
            engine.isOverride = false;
            setOverrideTimer(0);
          }
        }

        // 4. Update Player Movement (Grid Interpolation)
        if (engine.moveProgress === 0) {
          // Check if queued next direction is walkable
          if (engine.nextDir !== 'NONE') {
            const { nX, nY } = getNextTile(engine.playerTileX, engine.playerTileY, engine.nextDir);
            if (isWalkable(engine.grid, nY, nX)) {
              engine.playerDir = engine.nextDir;
            }
          }

          // Move in current direction if walkable
          if (engine.playerDir !== 'NONE') {
            const { nX, nY } = getNextTile(engine.playerTileX, engine.playerTileY, engine.playerDir);
            if (isWalkable(engine.grid, nY, nX)) {
              engine.moveProgress = engine.playerSpeed;
            } else {
              engine.playerDir = 'NONE';
            }
          }
        } else {
          engine.moveProgress += engine.playerSpeed;
          if (engine.moveProgress >= 1) {
            const { nX, nY } = getNextTile(engine.playerTileX, engine.playerTileY, engine.playerDir);
            engine.playerTileX = nX;
            engine.playerTileY = nY;
            engine.moveProgress = 0;

            // Check Collectible at new tile
            const currentCell = engine.grid[nY][nX];
            if (currentCell === 0) {
              // Collected Data Packet (+10 pts)
              playPelletSound();
              engine.grid[nY][nX] = 3;
              engine.score += 10;
              setScore(engine.score);
              engine.remainingPackets--;
              spawnExplosion(nX * tileW + tileW / 2, nY * tileH + tileH / 2, '#FFCC66', 4);
            } else if (currentCell === 2) {
              // Collected System Override Node (+50 pts, trigger 8-sec Override mode)
              playPowerupSound();
              engine.grid[nY][nX] = 3;
              engine.score += 50;
              setScore(engine.score);
              engine.remainingPackets--;
              engine.isOverride = true;
              engine.overrideEndTime = now + 8000;
              spawnExplosion(nX * tileW + tileW / 2, nY * tileH + tileH / 2, '#38BDF8', 12);
            }

            // High Score Check
            if (engine.score > highScore) {
              setHighScore(engine.score);
              localStorage.setItem('yash_datamaze_highscore', engine.score.toString());
              setIsNewHigh(true);
            }

            // Level Cleared Check
            if (engine.remainingPackets <= 0) {
              playVictorySound();
              engine.state = 'LEVEL_COMPLETE';
              setGameState('LEVEL_COMPLETE');
              engine.score += 500;
              setScore(engine.score);
              setTimeout(() => {
                initLevel(engine.level + 1, true);
              }, 1800);
            }
          }
        }

        // Calculate smooth interpolated player pixel X, Y
        const pCurrentX = engine.playerTileX * tileW;
        const pCurrentY = engine.playerTileY * tileH;
        let pTargetX = pCurrentX;
        let pTargetY = pCurrentY;
        if (engine.playerDir !== 'NONE') {
          const { nX, nY } = getNextTile(engine.playerTileX, engine.playerTileY, engine.playerDir);
          pTargetX = nX * tileW;
          pTargetY = nY * tileH;
        }
        engine.playerX = pCurrentX + (pTargetX - pCurrentX) * engine.moveProgress;
        engine.playerY = pCurrentY + (pTargetY - pCurrentY) * engine.moveProgress;

        // 5. Update Enemy Movements & AI
        for (const enemy of engine.enemies) {
          if (enemy.moveProgress === 0) {
            const nextDir = chooseEnemyDirection(
              enemy,
              engine.grid,
              engine.playerTileX,
              engine.playerTileY,
              engine.isOverride
            );
            enemy.dir = nextDir;
            if (nextDir !== 'NONE') {
              const { nX, nY } = getNextTile(enemy.tileX, enemy.tileY, nextDir);
              enemy.targetTileX = nX;
              enemy.targetTileY = nY;
              enemy.moveProgress = enemy.speed;
            }
          } else {
            enemy.moveProgress += enemy.speed;
            if (enemy.moveProgress >= 1) {
              enemy.tileX = enemy.targetTileX;
              enemy.tileY = enemy.targetTileY;
              enemy.moveProgress = 0;
            }
          }

          const eCurrentX = enemy.tileX * tileW;
          const eCurrentY = enemy.tileY * tileH;
          const eTargetX = enemy.targetTileX * tileW;
          const eTargetY = enemy.targetTileY * tileH;
          enemy.x = eCurrentX + (eTargetX - eCurrentX) * enemy.moveProgress;
          enemy.y = eCurrentY + (eTargetY - eCurrentY) * enemy.moveProgress;

          // 6. Check Collision between Player & Enemy
          const dist = Math.hypot(
            engine.playerX + tileW / 2 - (enemy.x + tileW / 2),
            engine.playerY + tileH / 2 - (enemy.y + tileH / 2)
          );

          if (dist < tileW * 0.75) {
            if (engine.isOverride) {
              // Player eats/destroys enemy during System Override (+100 pts)
              playEatGhostSound();
              spawnExplosion(enemy.x + tileW / 2, enemy.y + tileH / 2, '#38BDF8', 14);
              engine.score += 100;
              setScore(engine.score);
              // Reset enemy to spawn house
              enemy.tileX = 9;
              enemy.tileY = 7;
              enemy.targetTileX = 9;
              enemy.targetTileY = 7;
              enemy.moveProgress = 0;
            } else {
              // Player hits enemy in normal state -> lose 1 life
              playExplosionSound();
              spawnExplosion(engine.playerX + tileW / 2, engine.playerY + tileH / 2, '#FF6B6B', 16);
              engine.lives -= 1;
              setLives(engine.lives);
              engine.screenShake = 12;

              // Reset Player & Enemies positions
              engine.playerTileX = 9;
              engine.playerTileY = 11;
              engine.playerX = 9 * tileW;
              engine.playerY = 11 * tileH;
              engine.playerDir = 'NONE';
              engine.nextDir = 'NONE';
              engine.moveProgress = 0;

              for (const e of engine.enemies) {
                e.tileX = 9;
                e.tileY = 7;
                e.targetTileX = 9;
                e.targetTileY = 7;
                e.moveProgress = 0;
              }

              if (engine.lives <= 0) {
                engine.state = 'GAMEOVER';
                setGameState('GAMEOVER');
                playGameOverSound();
              }
              break;
            }
          }
        }

        // 7. Update Particles
        for (let i = engine.particles.length - 1; i >= 0; i--) {
          const pt = engine.particles[i];
          pt.x += pt.vx;
          pt.y += pt.vy;
          pt.life++;
          if (pt.life >= pt.maxLife) {
            engine.particles.splice(i, 1);
          }
        }
      }

      // 8. Render Particles
      for (const pt of engine.particles) {
        const alpha = 1 - pt.life / pt.maxLife;
        ctx.fillStyle = pt.color;
        ctx.globalAlpha = alpha;
        ctx.fillRect(pt.x, pt.y, pt.size, pt.size);
      }
      ctx.globalAlpha = 1.0;

      // 9. Render Enemies
      for (const e of engine.enemies) {
        const color = engine.isOverride
          ? Math.sin(now * 0.01) > 0
            ? '#38BDF8'
            : '#FFFFFF'
          : e.color;

        ctx.shadowColor = color;
        ctx.shadowBlur = 6;
        drawSprite(ctx, e.sprite, e.x + 2, e.y + 2, tileW - 4, tileH - 4, color);
        ctx.shadowBlur = 0;
      }

      // 10. Render Player Data Node
      if (engine.state === 'PLAYING' || engine.state === 'PAUSED') {
        const playerColor = engine.isOverride ? '#38BDF8' : '#8AFF80';
        ctx.shadowColor = playerColor;
        ctx.shadowBlur = 10;
        drawSprite(
          ctx,
          PLAYER_NODE_SPRITE,
          engine.playerX + 2,
          engine.playerY + 2,
          tileW - 4,
          tileH - 4,
          playerColor
        );
        ctx.shadowBlur = 0;
      }

      ctx.restore();

      animFrameIdRef.current = requestAnimationFrame(loop);
    };

    animFrameIdRef.current = requestAnimationFrame(loop);

    return () => {
      if (animFrameIdRef.current) {
        cancelAnimationFrame(animFrameIdRef.current);
      }
    };
  }, [highScore, initLevel]);

  // Keyboard Event Listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't intercept keypress if user is typing in an input or textarea
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA'
      ) {
        return;
      }

      const state = engineRef.current.state;

      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        if (state === 'PLAYING') e.preventDefault();
        engineRef.current.nextDir = 'UP';
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        if (state === 'PLAYING') e.preventDefault();
        engineRef.current.nextDir = 'DOWN';
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        if (state === 'PLAYING') e.preventDefault();
        engineRef.current.nextDir = 'LEFT';
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        if (state === 'PLAYING') e.preventDefault();
        engineRef.current.nextDir = 'RIGHT';
      } else if (e.key === ' ' || e.code === 'Space') {
        if (state === 'READY' || state === 'GAMEOVER') {
          e.preventDefault();
          startGame();
        }
      } else if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') {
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
  }, [startGame]);

  return (
    <div className="w-full flex flex-col items-center select-none font-mono">
      {/* Game Window Header HUD Bar */}
      <div className="w-full max-w-[650px] bg-[#0D0D0D] border border-[#2A2A2A] border-b-0 rounded-t-md p-3 flex items-center justify-between text-xs sm:text-sm text-[#E6E6E6]">
        {/* Score & Lives */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="text-[#777777]">DATA:</span>
            <span className="text-[#8AFF80] font-bold tracking-wider text-glow-green">
              {score.toString().padStart(6, '0')}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-[#777777]">LIVES:</span>
            <span className="text-[#FF6B6B] flex items-center gap-1">
              {Array.from({ length: 3 }).map((_, i) => (
                <span
                  key={i}
                  className={`transition-opacity ${i < lives ? 'opacity-100' : 'opacity-20'}`}
                >
                  ♥
                </span>
              ))}
            </span>
          </div>
        </div>

        {/* Override status, Level & High Score */}
        <div className="flex items-center gap-4">
          {overrideTimer > 0 && (
            <div className="flex items-center gap-1 text-[#38BDF8] font-bold text-xs animate-pulse">
              <Zap size={13} />
              <span>OVERRIDE [{overrideTimer}s]</span>
            </div>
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
            className="text-[#777777] hover:text-[#38BDF8] transition-colors p-1 cursor-pointer"
            title="Toggle Sound (M key)"
          >
            {muted ? <VolumeX size={15} className="text-[#FF6B6B]" /> : <Volume2 size={15} className="text-[#38BDF8]" />}
          </button>
        </div>
      </div>

      {/* Canvas Container Area */}
      <div className="relative w-full max-w-[650px] aspect-[1.4/1] bg-[#080808] border border-[#2A2A2A] overflow-hidden flex items-center justify-center">
        <canvas
          ref={canvasRef}
          width={532}
          height={420}
          className="w-full h-full object-contain block"
        />

        {/* READY Overlay Screen */}
        {gameState === 'READY' && (
          <div className="absolute inset-0 bg-[#080808]/90 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-center space-y-5 border border-[#2A2A2A]">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 text-[11px] text-[#38BDF8] border border-[#38BDF8]/30 bg-[#38BDF8]/10 px-2.5 py-0.5 rounded uppercase tracking-wider">
                <Sparkles size={13} />
                <span>CYBER_MAZE // V1.0</span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-[#8AFF80] uppercase tracking-wider text-glow-green">
                DATA MAZE
              </h2>
              <p className="text-xs sm:text-sm text-[#777777] max-w-sm">
                Navigate the network corridors, harvest data packets, and activate system overrides to purge security processes!
              </p>
            </div>

            <div className="space-y-3">
              <button
                onClick={startGame}
                className="px-6 py-3 rounded bg-[#8AFF80]/15 hover:bg-[#8AFF80]/25 border border-[#8AFF80] text-[#8AFF80] font-mono text-sm font-bold flex items-center gap-2 transition-all cursor-pointer shadow-[0_0_15px_rgba(138,255,128,0.2)] mx-auto group"
              >
                <Play size={18} className="fill-[#8AFF80] group-hover:scale-110 transition-transform" />
                <span>[ START NETWORK RUN ]</span>
              </button>

              <div className="text-[11px] text-[#777777]">
                Or press <span className="text-[#FFCC66] font-bold">SPACE</span> to launch
              </div>
            </div>

            {/* Controls Guide */}
            <div className="pt-2 border-t border-[#2A2A2A] w-full max-w-xs grid grid-cols-2 gap-2 text-[11px] text-[#E6E6E6]">
              <div>
                <span className="text-[#777777]">Navigate:</span>{' '}
                <span className="text-[#FFCC66]">WASD / ← ↑ ↓ →</span>
              </div>
              <div>
                <span className="text-[#777777]">Pause:</span>{' '}
                <span className="text-[#FFCC66]">P / ESC</span>
              </div>
            </div>
          </div>
        )}

        {/* PAUSED Overlay Screen */}
        {gameState === 'PAUSED' && (
          <div className="absolute inset-0 bg-[#080808]/85 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-center space-y-4">
            <h3 className="text-2xl font-bold text-[#FFCC66] tracking-widest uppercase">
              // GAME PAUSED
            </h3>
            <p className="text-xs text-[#777777]">Press P or ESC to resume</p>
            <button
              onClick={pauseGame}
              className="px-4 py-2 rounded bg-[#FFCC66]/10 border border-[#FFCC66] text-[#FFCC66] text-xs font-semibold hover:bg-[#FFCC66]/20 transition-all cursor-pointer"
            >
              RESUME GAME
            </button>
          </div>
        )}

        {/* LEVEL COMPLETE Overlay Screen */}
        {gameState === 'LEVEL_COMPLETE' && (
          <div className="absolute inset-0 bg-[#080808]/90 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-center space-y-3 border border-[#8AFF80]/40">
            <h3 className="text-2xl sm:text-3xl font-extrabold text-[#8AFF80] uppercase tracking-widest text-glow-green">
              DATASET SECURED
            </h3>
            <p className="text-xs text-[#FFCC66] font-bold">
              ADVANCING TO LEVEL {level + 1}...
            </p>
          </div>
        )}

        {/* GAME OVER Overlay Screen */}
        {gameState === 'GAMEOVER' && (
          <div className="absolute inset-0 bg-[#080808]/92 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-center space-y-5 border border-[#FF6B6B]/40">
            <div className="space-y-1">
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#FF6B6B] uppercase tracking-widest">
                SYSTEM FAILURE
              </h2>
              <div className="text-xs text-[#777777]">ALL DATA LOST</div>
            </div>

            {isNewHigh && (
              <div className="inline-flex items-center gap-1.5 text-xs text-[#FFCC66] border border-[#FFCC66] bg-[#FFCC66]/10 px-3 py-1 rounded font-bold animate-bounce">
                <Trophy size={14} />
                <span>NEW HIGH SCORE!</span>
              </div>
            )}

            <div className="bg-[#0D0D0D] border border-[#2A2A2A] rounded p-3 w-full max-w-xs space-y-1 text-xs">
              <div className="flex justify-between text-[#777777]">
                <span>DATA RECOVERED:</span>
                <span className="text-[#8AFF80] font-bold">{score}</span>
              </div>
              <div className="flex justify-between text-[#777777]">
                <span>HIGH SCORE:</span>
                <span className="text-[#FFCC66] font-bold">{highScore}</span>
              </div>
              <div className="flex justify-between text-[#777777]">
                <span>LEVEL REACHED:</span>
                <span className="text-[#E6E6E6] font-bold">{level}</span>
              </div>
            </div>

            <div className="space-y-2">
              <button
                onClick={startGame}
                className="px-6 py-2.5 rounded bg-[#8AFF80]/15 hover:bg-[#8AFF80]/25 border border-[#8AFF80] text-[#8AFF80] font-mono text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer shadow-[0_0_12px_rgba(138,255,128,0.2)] mx-auto"
              >
                <RotateCcw size={16} />
                <span>[ REBOOT MAZE ]</span>
              </button>
              <div className="text-[11px] text-[#777777]">
                Press <span className="text-[#FFCC66] font-bold">SPACE</span> to play again
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Mobile D-Pad Controls */}
      <div className="w-full max-w-[650px] bg-[#0D0D0D] border border-[#2A2A2A] border-t-0 rounded-b-md p-3 flex flex-col items-center gap-2">
        <div className="flex flex-col items-center gap-1">
          <button
            onClick={() => (engineRef.current.nextDir = 'UP')}
            className="w-12 h-9 rounded bg-[#080808] border border-[#2A2A2A] active:border-[#8AFF80] text-[#8AFF80] font-bold flex items-center justify-center cursor-pointer text-sm"
            aria-label="Move Up"
          >
            ↑
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => (engineRef.current.nextDir = 'LEFT')}
              className="w-12 h-9 rounded bg-[#080808] border border-[#2A2A2A] active:border-[#8AFF80] text-[#8AFF80] font-bold flex items-center justify-center cursor-pointer text-sm"
              aria-label="Move Left"
            >
              ←
            </button>
            <button
              onClick={() => (engineRef.current.nextDir = 'DOWN')}
              className="w-12 h-9 rounded bg-[#080808] border border-[#2A2A2A] active:border-[#8AFF80] text-[#8AFF80] font-bold flex items-center justify-center cursor-pointer text-sm"
              aria-label="Move Down"
            >
              ↓
            </button>
            <button
              onClick={() => (engineRef.current.nextDir = 'RIGHT')}
              className="w-12 h-9 rounded bg-[#080808] border border-[#2A2A2A] active:border-[#8AFF80] text-[#8AFF80] font-bold flex items-center justify-center cursor-pointer text-sm"
              aria-label="Move Right"
            >
              →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
