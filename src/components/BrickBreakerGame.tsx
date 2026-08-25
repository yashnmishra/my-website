import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Play, RotateCcw, Pause, Sparkles, Trophy, Layers, Zap, Volume2, VolumeX } from 'lucide-react';
import {
  playHitSound,
  playExplosionSound,
  playPelletSound,
  playPowerupSound,
  playVictorySound,
  playGameOverSound,
  isAudioMuted,
  toggleAudioMute,
} from '../utils/arcadeAudio';

type GameState = 'READY' | 'PLAYING' | 'PAUSED' | 'LEVEL_COMPLETE' | 'GAMEOVER' | 'VICTORY';
type PowerUpType = 'WIDE' | 'MULTI' | 'LASER' | 'SLOW' | 'LIFE';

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

interface Ball {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  speed: number;
  color: string;
}

interface Brick {
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
  hp: number;
  maxHp: number;
  type: 'STANDARD' | 'ARMORED' | 'SPECIAL' | 'BONUS';
  points: number;
  color: string;
  hasPowerUp: boolean;
}

interface PowerUpItem {
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
  type: PowerUpType;
  label: string;
  color: string;
}

interface LaserBolt {
  x: number;
  y: number;
  vy: number;
}

// 5 Matrix Level Patterns (8 columns x 5 rows max)
const LEVEL_LAYOUTS: Array<Array<{ row: number; col: number; type: 'STANDARD' | 'ARMORED' | 'SPECIAL' | 'BONUS' }>> = [
  // Level 1: Entry Security Matrix
  [
    { row: 0, col: 0, type: 'STANDARD' }, { row: 0, col: 1, type: 'STANDARD' }, { row: 0, col: 2, type: 'STANDARD' }, { row: 0, col: 3, type: 'STANDARD' },
    { row: 0, col: 4, type: 'STANDARD' }, { row: 0, col: 5, type: 'STANDARD' }, { row: 0, col: 6, type: 'STANDARD' }, { row: 0, col: 7, type: 'STANDARD' },
    { row: 1, col: 0, type: 'STANDARD' }, { row: 1, col: 1, type: 'ARMORED' }, { row: 1, col: 2, type: 'STANDARD' }, { row: 1, col: 3, type: 'BONUS' },
    { row: 1, col: 4, type: 'BONUS' }, { row: 1, col: 5, type: 'STANDARD' }, { row: 1, col: 6, type: 'ARMORED' }, { row: 1, col: 7, type: 'STANDARD' },
    { row: 2, col: 1, type: 'STANDARD' }, { row: 2, col: 2, type: 'STANDARD' }, { row: 2, col: 3, type: 'STANDARD' }, { row: 2, col: 4, type: 'STANDARD' },
    { row: 2, col: 5, type: 'STANDARD' }, { row: 2, col: 6, type: 'STANDARD' },
  ],
  // Level 2: Pyramid Node Network
  [
    { row: 0, col: 3, type: 'SPECIAL' }, { row: 0, col: 4, type: 'SPECIAL' },
    { row: 1, col: 2, type: 'ARMORED' }, { row: 1, col: 3, type: 'BONUS' }, { row: 1, col: 4, type: 'BONUS' }, { row: 1, col: 5, type: 'ARMORED' },
    { row: 2, col: 1, type: 'STANDARD' }, { row: 2, col: 2, type: 'STANDARD' }, { row: 2, col: 3, type: 'ARMORED' }, { row: 2, col: 4, type: 'ARMORED' }, { row: 2, col: 5, type: 'STANDARD' }, { row: 2, col: 6, type: 'STANDARD' },
    { row: 3, col: 0, type: 'STANDARD' }, { row: 3, col: 1, type: 'STANDARD' }, { row: 3, col: 2, type: 'STANDARD' }, { row: 3, col: 3, type: 'STANDARD' }, { row: 3, col: 4, type: 'STANDARD' }, { row: 3, col: 5, type: 'STANDARD' }, { row: 3, col: 6, type: 'STANDARD' }, { row: 3, col: 7, type: 'STANDARD' },
  ],
  // Level 3: Checkerboard Encryption Grid
  [
    { row: 0, col: 0, type: 'SPECIAL' }, { row: 0, col: 2, type: 'BONUS' }, { row: 0, col: 4, type: 'BONUS' }, { row: 0, col: 6, type: 'SPECIAL' },
    { row: 1, col: 1, type: 'ARMORED' }, { row: 1, col: 3, type: 'ARMORED' }, { row: 1, col: 5, type: 'ARMORED' }, { row: 1, col: 7, type: 'ARMORED' },
    { row: 2, col: 0, type: 'STANDARD' }, { row: 2, col: 2, type: 'SPECIAL' }, { row: 2, col: 4, type: 'SPECIAL' }, { row: 2, col: 6, type: 'STANDARD' },
    { row: 3, col: 1, type: 'BONUS' }, { row: 3, col: 3, type: 'STANDARD' }, { row: 3, col: 5, type: 'STANDARD' }, { row: 3, col: 7, type: 'BONUS' },
  ],
  // Level 4: Firewall Fortress
  [
    { row: 0, col: 0, type: 'ARMORED' }, { row: 0, col: 1, type: 'SPECIAL' }, { row: 0, col: 2, type: 'ARMORED' }, { row: 0, col: 3, type: 'SPECIAL' }, { row: 0, col: 4, type: 'SPECIAL' }, { row: 0, col: 5, type: 'ARMORED' }, { row: 0, col: 6, type: 'SPECIAL' }, { row: 0, col: 7, type: 'ARMORED' },
    { row: 1, col: 0, type: 'SPECIAL' }, { row: 1, col: 2, type: 'BONUS' }, { row: 1, col: 5, type: 'BONUS' }, { row: 1, col: 7, type: 'SPECIAL' },
    { row: 2, col: 0, type: 'ARMORED' }, { row: 2, col: 1, type: 'STANDARD' }, { row: 2, col: 2, type: 'STANDARD' }, { row: 2, col: 3, type: 'SPECIAL' }, { row: 2, col: 4, type: 'SPECIAL' }, { row: 2, col: 5, type: 'STANDARD' }, { row: 2, col: 6, type: 'STANDARD' }, { row: 2, col: 7, type: 'ARMORED' },
    { row: 3, col: 1, type: 'BONUS' }, { row: 3, col: 3, type: 'ARMORED' }, { row: 3, col: 4, type: 'ARMORED' }, { row: 3, col: 6, type: 'BONUS' },
  ],
  // Level 5: Master Core Matrix
  [
    { row: 0, col: 0, type: 'SPECIAL' }, { row: 0, col: 1, type: 'SPECIAL' }, { row: 0, col: 2, type: 'SPECIAL' }, { row: 0, col: 3, type: 'SPECIAL' }, { row: 0, col: 4, type: 'SPECIAL' }, { row: 0, col: 5, type: 'SPECIAL' }, { row: 0, col: 6, type: 'SPECIAL' }, { row: 0, col: 7, type: 'SPECIAL' },
    { row: 1, col: 0, type: 'ARMORED' }, { row: 1, col: 1, type: 'BONUS' }, { row: 1, col: 2, type: 'ARMORED' }, { row: 1, col: 3, type: 'BONUS' }, { row: 1, col: 4, type: 'BONUS' }, { row: 1, col: 5, type: 'ARMORED' }, { row: 1, col: 6, type: 'BONUS' }, { row: 1, col: 7, type: 'ARMORED' },
    { row: 2, col: 0, type: 'SPECIAL' }, { row: 2, col: 1, type: 'ARMORED' }, { row: 2, col: 2, type: 'SPECIAL' }, { row: 2, col: 3, type: 'ARMORED' }, { row: 2, col: 4, type: 'ARMORED' }, { row: 2, col: 5, type: 'SPECIAL' }, { row: 2, col: 6, type: 'ARMORED' }, { row: 2, col: 7, type: 'SPECIAL' },
    { row: 3, col: 1, type: 'BONUS' }, { row: 3, col: 2, type: 'STANDARD' }, { row: 3, col: 3, type: 'BONUS' }, { row: 3, col: 4, type: 'BONUS' }, { row: 3, col: 5, type: 'STANDARD' }, { row: 3, col: 6, type: 'BONUS' },
  ],
];

export const BrickBreakerGame: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // React state for HUD
  const [gameState, setGameState] = useState<GameState>('READY');
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [level, setLevel] = useState(1);
  const [highScore, setHighScore] = useState<number>(() => {
    const saved = localStorage.getItem('yash_brickbreaker_highscore');
    return saved ? parseInt(saved, 10) : 0;
  });
  const [isNewHigh, setIsNewHigh] = useState(false);
  const [combo, setCombo] = useState(0);
  const [muted, setMuted] = useState(isAudioMuted());
  const [activePowerUp, setActivePowerUp] = useState<string | null>(null);

  // Mutable Game Engine Refs
  const engineRef = useRef({
    state: 'READY' as GameState,
    paddleX: 270,
    paddleY: 390,
    paddleWidth: 80,
    paddleHeight: 10,
    paddleSpeed: 7,
    basePaddleWidth: 80,
    // Ball state
    balls: [] as Ball[],
    isBallSticky: true,
    // Bricks
    bricks: [] as Brick[],
    totalBricks: 0,
    remainingBricks: 0,
    // Powerups & Lasers
    powerUps: [] as PowerUpItem[],
    lasers: [] as LaserBolt[],
    particles: [] as Particle[],
    // Powerup Timers (ms)
    wideTimer: 0,
    laserTimer: 0,
    slowTimer: 0,
    lastShotTime: 0,
    // Input state
    keys: { left: false, right: false, launch: false },
    touchLeft: false,
    touchRight: false,
    touchLaunch: false,
    mouseActive: false,
    mouseX: 270,
    score: 0,
    lives: 3,
    level: 1,
    combo: 0,
    screenShake: 0,
    nextId: 1,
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

  // Helper to add explosion particles
  const spawnExplosion = (x: number, y: number, color: string, count = 10) => {
    const particles = engineRef.current.particles;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1 + Math.random() * 4;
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

  // Helper to generate procedural brick layouts for levels 6+ (lvlIndex >= 5)
  const generateProceduralLayout = (lvlIndex: number): Array<{ row: number; col: number; type: 'STANDARD' | 'ARMORED' | 'SPECIAL' | 'BONUS' }> => {
    const layout: Array<{ row: number; col: number; type: 'STANDARD' | 'ARMORED' | 'SPECIAL' | 'BONUS' }> = [];
    const rows = Math.min(6, 4 + Math.floor((lvlIndex - 4) / 3));
    const cols = 8;
    const patternType = lvlIndex % 5;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        let include = false;
        let type: 'STANDARD' | 'ARMORED' | 'SPECIAL' | 'BONUS' = 'STANDARD';

        if (patternType === 0) {
          // Full Matrix Defense with Center Core
          include = true;
          if (r === 0 || r === rows - 1) {
            type = Math.random() < 0.4 ? 'ARMORED' : 'STANDARD';
          } else if ((c === 3 || c === 4) && r === Math.floor(rows / 2)) {
            type = 'SPECIAL';
          } else if (c % 2 === r % 2) {
            type = 'ARMORED';
          } else if (Math.random() < 0.25) {
            type = 'BONUS';
          }
        } else if (patternType === 1) {
          // Diamond Matrix Core
          const dist = Math.abs(c - 3.5) + Math.abs(r - Math.floor(rows / 2));
          if (dist <= 3.5) {
            include = true;
            if (dist <= 1.5) {
              type = 'SPECIAL';
            } else if (dist <= 2.5) {
              type = 'ARMORED';
            } else {
              type = Math.random() < 0.3 ? 'BONUS' : 'STANDARD';
            }
          }
        } else if (patternType === 2) {
          // Alternating Checkerboard Shield
          if ((r + c) % 2 === 0) {
            include = true;
            if (r === 0) type = 'SPECIAL';
            else if (r === 1) type = 'ARMORED';
            else if (r % 2 === 1) type = 'BONUS';
            else type = 'STANDARD';
          }
        } else if (patternType === 3) {
          // Twin Wings Formation
          if (c < 3 || c > 4 || r === 0) {
            include = true;
            if (c === 0 || c === 7) type = 'ARMORED';
            else if (r === 0) type = 'SPECIAL';
            else if (Math.random() < 0.25) type = 'BONUS';
            else type = 'STANDARD';
          }
        } else {
          // Heavy Sentinel Grid
          if (r % 2 === 0 || c === 0 || c === 7 || c === 3 || c === 4) {
            include = true;
            if (r === 0) type = 'ARMORED';
            else if (c === 3 || c === 4) type = 'SPECIAL';
            else if (Math.random() < 0.3) type = 'BONUS';
            else type = 'STANDARD';
          }
        }

        if (include) {
          layout.push({ row: r, col: c, type });
        }
      }
    }

    if (layout.length < 12) {
      for (let c = 0; c < cols; c++) {
        layout.push({ row: 0, col: c, type: c % 2 === 0 ? 'STANDARD' : 'BONUS' });
      }
    }

    return layout;
  };

  // Helper to build brick layout for a level
  const buildBricks = useCallback((lvlIndex: number): Brick[] => {
    const layout =
      lvlIndex < LEVEL_LAYOUTS.length
        ? LEVEL_LAYOUTS[lvlIndex]
        : generateProceduralLayout(lvlIndex);

    const canvasW = 620;
    const cols = 8;
    const marginX = 30;
    const brickW = (canvasW - marginX * 2 - (cols - 1) * 6) / cols; // ~67px
    const brickH = 18;
    const startY = 45;

    // Color palettes for endless level waves
    const wavePalettes = [
      { std: '#8AFF80', arm: '#38BDF8', spc: '#A78BFA' }, // Wave 1: Green / Cyan / Purple
      { std: '#F472B6', arm: '#F59E0B', spc: '#10B981' }, // Wave 2: Pink / Amber / Emerald
      { std: '#38BDF8', arm: '#818CF8', spc: '#F43F5E' }, // Wave 3: Sky / Indigo / Rose
      { std: '#FBBF24', arm: '#EC4899', spc: '#06B6D4' }, // Wave 4: Yellow / Pink / Cyan
      { std: '#34D399', arm: '#A78BFA', spc: '#FB923C' }, // Wave 5: Emerald / Purple / Orange
    ];
    const palette = wavePalettes[lvlIndex % wavePalettes.length];

    let idCounter = 1;
    return layout.map((item) => {
      let hp = 1;
      let points = 10;
      let color = palette.std;

      if (item.type === 'ARMORED') {
        hp = Math.min(4, 2 + Math.floor(lvlIndex / 5));
        points = 25 * (1 + Math.floor(lvlIndex / 5));
        color = palette.arm;
      } else if (item.type === 'SPECIAL') {
        hp = Math.min(5, 3 + Math.floor(lvlIndex / 4));
        points = 50 * (1 + Math.floor(lvlIndex / 4));
        color = palette.spc;
      } else if (item.type === 'BONUS') {
        hp = 1;
        points = 100;
        color = '#FFCC66'; // Amber
      }

      const bx = marginX + item.col * (brickW + 6);
      const by = startY + item.row * (brickH + 6);

      return {
        id: idCounter++,
        x: bx,
        y: by,
        width: brickW,
        height: brickH,
        hp,
        maxHp: hp,
        type: item.type,
        points,
        color,
        hasPowerUp: item.type === 'BONUS' || Math.random() < 0.25,
      };
    });
  }, []);

  // Initialize level
  const initLevel = useCallback(
    (lvl: number, keepScoreLives = false) => {
      const canvasW = 620;
      const canvasH = 420;
      const lvlBricks = buildBricks(lvl - 1);

      const pWidth = 80;
      const pX = canvasW / 2 - pWidth / 2;
      const pY = canvasH - 30;

      const currentScore = keepScoreLives ? engineRef.current.score : 0;
      const currentLives = keepScoreLives ? engineRef.current.lives : 3;

      engineRef.current = {
        state: 'PLAYING',
        paddleX: pX,
        paddleY: pY,
        paddleWidth: pWidth,
        paddleHeight: 10,
        paddleSpeed: 7,
        basePaddleWidth: 80,
        balls: [
          {
            x: pX + pWidth / 2,
            y: pY - 8,
            vx: 3,
            vy: -5,
            radius: 5,
            speed: 5.5,
            color: '#8AFF80',
          },
        ],
        isBallSticky: true,
        bricks: lvlBricks,
        totalBricks: lvlBricks.length,
        remainingBricks: lvlBricks.length,
        powerUps: [],
        lasers: [],
        particles: [],
        wideTimer: 0,
        laserTimer: 0,
        slowTimer: 0,
        lastShotTime: 0,
        keys: { left: false, right: false, launch: false },
        touchLeft: false,
        touchRight: false,
        touchLaunch: false,
        mouseActive: false,
        mouseX: pX,
        score: currentScore,
        lives: currentLives,
        level: lvl,
        combo: 0,
        screenShake: 0,
        nextId: 1,
      };

      if (!keepScoreLives) {
        setScore(0);
        setLives(3);
        setIsNewHigh(false);
        playVictorySound();
      }
      setLevel(lvl);
      setCombo(0);
      setActivePowerUp(null);
      setGameState('PLAYING');
    },
    [buildBricks]
  );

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

  // Launch Ball
  const launchBall = useCallback(() => {
    if (engineRef.current.isBallSticky) {
      engineRef.current.isBallSticky = false;
      playHitSound();
    }
  }, []);

  // Main Canvas Render & Game Loop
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

      // CRT background grid
      ctx.strokeStyle = 'rgba(42, 42, 42, 0.4)';
      ctx.lineWidth = 1;
      const gridSize = 24;
      for (let x = 0; x < width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      if (engine.state === 'PLAYING') {
        // Update Powerup Timers
        if (engine.wideTimer > 0) {
          engine.wideTimer -= 16;
          if (engine.wideTimer <= 0) {
            engine.paddleWidth = engine.basePaddleWidth;
            setActivePowerUp(null);
          }
        }
        if (engine.laserTimer > 0) {
          engine.laserTimer -= 16;
          if (engine.laserTimer <= 0) {
            setActivePowerUp(null);
          }
        }
        if (engine.slowTimer > 0) {
          engine.slowTimer -= 16;
          if (engine.slowTimer <= 0) {
            setActivePowerUp(null);
          }
        }

        // 2. Handle Paddle Movement
        const moveLeft = engine.keys.left || engine.touchLeft;
        const moveRight = engine.keys.right || engine.touchRight;

        if (engine.mouseActive) {
          engine.paddleX = Math.max(
            8,
            Math.min(width - engine.paddleWidth - 8, engine.mouseX - engine.paddleWidth / 2)
          );
        } else if (moveLeft) {
          engine.paddleX = Math.max(8, engine.paddleX - engine.paddleSpeed);
        } else if (moveRight) {
          engine.paddleX = Math.min(width - engine.paddleWidth - 8, engine.paddleX + engine.paddleSpeed);
        }

        // Check Launch trigger
        if (engine.keys.launch || engine.touchLaunch) {
          if (engine.isBallSticky) {
            engine.isBallSticky = false;
            playHitSound();
          }
        }

        // Handle Laser Firing if LASER powerup active
        if (engine.laserTimer > 0 && now - engine.lastShotTime > 240) {
          engine.lastShotTime = now;
          engine.lasers.push({
            x: engine.paddleX + 10,
            y: engine.paddleY,
            vy: -8,
          });
          engine.lasers.push({
            x: engine.paddleX + engine.paddleWidth - 10,
            y: engine.paddleY,
            vy: -8,
          });
          playHitSound();
        }

        // 3. Update Ball(s) Movement
        for (let bIdx = engine.balls.length - 1; bIdx >= 0; bIdx--) {
          const ball = engine.balls[bIdx];

          if (engine.isBallSticky && bIdx === 0) {
            ball.x = engine.paddleX + engine.paddleWidth / 2;
            ball.y = engine.paddleY - ball.radius;
            continue;
          }

          const currentSpeedMult = engine.slowTimer > 0 ? 0.7 : 1.0;
          ball.x += ball.vx * currentSpeedMult;
          ball.y += ball.vy * currentSpeedMult;

          // Wall Collision - Left & Right
          if (ball.x - ball.radius <= 8) {
            ball.x = 8 + ball.radius;
            ball.vx = Math.abs(ball.vx);
            playHitSound();
          } else if (ball.x + ball.radius >= width - 8) {
            ball.x = width - 8 - ball.radius;
            ball.vx = -Math.abs(ball.vx);
            playHitSound();
          }

          // Wall Collision - Top
          if (ball.y - ball.radius <= 8) {
            ball.y = 8 + ball.radius;
            ball.vy = Math.abs(ball.vy);
            playHitSound();
          }

          // Paddle Collision
          if (
            ball.vy > 0 &&
            ball.y + ball.radius >= engine.paddleY &&
            ball.y - ball.radius <= engine.paddleY + engine.paddleHeight &&
            ball.x + ball.radius >= engine.paddleX &&
            ball.x - ball.radius <= engine.paddleX + engine.paddleWidth
          ) {
            // Rebound angle calculation based on hit position
            const hitPos = (ball.x - (engine.paddleX + engine.paddleWidth / 2)) / (engine.paddleWidth / 2);
            const maxAngle = (Math.PI / 180) * 60; // 60 deg max
            const angle = hitPos * maxAngle;

            const speed = Math.hypot(ball.vx, ball.vy);
            ball.vx = speed * Math.sin(angle);
            ball.vy = -speed * Math.cos(angle);

            // Reset combo on paddle bounce
            engine.combo = 0;
            setCombo(0);
            playHitSound();
            spawnExplosion(ball.x, engine.paddleY, '#8AFF80', 4);
          }

          // Brick Collision
          for (let i = engine.bricks.length - 1; i >= 0; i--) {
            const brick = engine.bricks[i];
            if (
              ball.x + ball.radius >= brick.x &&
              ball.x - ball.radius <= brick.x + brick.width &&
              ball.y + ball.radius >= brick.y &&
              ball.y - ball.radius <= brick.y + brick.height
            ) {
              // Determine collision direction
              const overlapLeft = ball.x + ball.radius - brick.x;
              const overlapRight = brick.x + brick.width - (ball.x - ball.radius);
              const overlapTop = ball.y + ball.radius - brick.y;
              const overlapBottom = brick.y + brick.height - (ball.y - ball.radius);

              const minOverlap = Math.min(overlapLeft, overlapRight, overlapTop, overlapBottom);

              if (minOverlap === overlapLeft || minOverlap === overlapRight) {
                ball.vx = -ball.vx;
              } else {
                ball.vy = -ball.vy;
              }

              // Brick hit logic
              brick.hp -= 1;
              engine.combo += 1;
              setCombo(engine.combo);
              const comboMult = Math.min(4, Math.floor(engine.combo / 2) + 1);

              if (brick.hp <= 0) {
                // Brick destroyed
                playExplosionSound();
                spawnExplosion(brick.x + brick.width / 2, brick.y + brick.height / 2, brick.color, 12);
                engine.score += brick.points * comboMult;
                setScore(engine.score);

                // High score check
                if (engine.score > highScore) {
                  setHighScore(engine.score);
                  localStorage.setItem('yash_brickbreaker_highscore', engine.score.toString());
                  setIsNewHigh(true);
                }

                // Spawn Powerup Drop
                if (brick.hasPowerUp) {
                  const types: PowerUpType[] = ['WIDE', 'MULTI', 'LASER', 'SLOW', 'LIFE'];
                  const pType = types[Math.floor(Math.random() * types.length)];
                  engine.powerUps.push({
                    id: engine.nextId++,
                    x: brick.x + brick.width / 2 - 18,
                    y: brick.y,
                    width: 36,
                    height: 14,
                    type: pType,
                    label: pType,
                    color: pType === 'LIFE' ? '#FF6B6B' : pType === 'LASER' ? '#A78BFA' : '#FFCC66',
                  });
                }

                engine.bricks.splice(i, 1);
                engine.remainingBricks -= 1;

                // Check Level Cleared
                if (engine.remainingBricks <= 0) {
                  playVictorySound();
                  engine.state = 'LEVEL_COMPLETE';
                  setGameState('LEVEL_COMPLETE');
                  const bonus = 500 + engine.level * 100;
                  engine.score += bonus;
                  setScore(engine.score);

                  if (engine.score > highScore) {
                    setHighScore(engine.score);
                    localStorage.setItem('yash_brickbreaker_highscore', engine.score.toString());
                    setIsNewHigh(true);
                  }

                  setTimeout(() => {
                    initLevel(engine.level + 1, true);
                  }, 1800);
                }
              } else {
                // Brick damaged
                playPelletSound();
                spawnExplosion(ball.x, ball.y, brick.color, 5);
              }
              break;
            }
          }

          // Check Ball Lost below paddle
          if (ball.y - ball.radius > height) {
            engine.balls.splice(bIdx, 1);

            if (engine.balls.length === 0) {
              // Lost all active balls
              playExplosionSound();
              engine.lives -= 1;
              setLives(engine.lives);
              engine.screenShake = 10;
              engine.combo = 0;
              setCombo(0);

              if (engine.lives <= 0) {
                engine.state = 'GAMEOVER';
                setGameState('GAMEOVER');
                playGameOverSound();
              } else {
                // Respawn sticky ball
                engine.isBallSticky = true;
                engine.balls.push({
                  x: engine.paddleX + engine.paddleWidth / 2,
                  y: engine.paddleY - 8,
                  vx: 3,
                  vy: -5,
                  radius: 5,
                  speed: 5.5,
                  color: '#8AFF80',
                });
              }
            }
          }
        }

        // 4. Update Laser Bolts
        for (let i = engine.lasers.length - 1; i >= 0; i--) {
          const laser = engine.lasers[i];
          laser.y += laser.vy;

          if (laser.y < 0) {
            engine.lasers.splice(i, 1);
            continue;
          }

          // Laser hit brick check
          for (let j = engine.bricks.length - 1; j >= 0; j--) {
            const brick = engine.bricks[j];
            if (
              laser.x >= brick.x &&
              laser.x <= brick.x + brick.width &&
              laser.y >= brick.y &&
              laser.y <= brick.y + brick.height
            ) {
              engine.lasers.splice(i, 1);
              brick.hp -= 1;
              spawnExplosion(laser.x, laser.y, '#A78BFA', 6);

              if (brick.hp <= 0) {
                playExplosionSound();
                engine.score += brick.points;
                setScore(engine.score);
                engine.bricks.splice(j, 1);
                engine.remainingBricks -= 1;

                if (engine.remainingBricks <= 0) {
                  playVictorySound();
                  engine.state = 'LEVEL_COMPLETE';
                  setGameState('LEVEL_COMPLETE');
                  const bonus = 500 + engine.level * 100;
                  engine.score += bonus;
                  setScore(engine.score);

                  if (engine.score > highScore) {
                    setHighScore(engine.score);
                    localStorage.setItem('yash_brickbreaker_highscore', engine.score.toString());
                    setIsNewHigh(true);
                  }

                  setTimeout(() => {
                    initLevel(engine.level + 1, true);
                  }, 1800);
                }
              } else {
                playHitSound();
              }
              break;
            }
          }
        }

        // 5. Update Power-Up Items
        for (let i = engine.powerUps.length - 1; i >= 0; i--) {
          const item = engine.powerUps[i];
          item.y += 2.0;

          // Check caught by paddle
          if (
            item.y + item.height >= engine.paddleY &&
            item.y <= engine.paddleY + engine.paddleHeight &&
            item.x + item.width >= engine.paddleX &&
            item.x <= engine.paddleX + engine.paddleWidth
          ) {
            playPowerupSound();
            spawnExplosion(item.x + item.width / 2, item.y, item.color, 12);

            // Apply Powerup Effect
            if (item.type === 'WIDE') {
              engine.paddleWidth = 120;
              engine.wideTimer = 10000;
              setActivePowerUp('WIDE PADDLE');
            } else if (item.type === 'MULTI') {
              const mainBall = engine.balls[0] || { x: engine.paddleX + 40, y: engine.paddleY - 10 };
              engine.balls.push({
                x: mainBall.x,
                y: mainBall.y,
                vx: -4,
                vy: -4,
                radius: 5,
                speed: 5.5,
                color: '#FFCC66',
              });
              setActivePowerUp('MULTI BALL');
            } else if (item.type === 'LASER') {
              engine.laserTimer = 8000;
              setActivePowerUp('LASER SHOT');
            } else if (item.type === 'SLOW') {
              engine.slowTimer = 8000;
              setActivePowerUp('SLOW BALL');
            } else if (item.type === 'LIFE') {
              engine.lives = Math.min(5, engine.lives + 1);
              setLives(engine.lives);
              setActivePowerUp('+1 LIFE');
            }

            engine.powerUps.splice(i, 1);
          } else if (item.y > height) {
            engine.powerUps.splice(i, 1);
          }
        }

        // 6. Update Particles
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

      // 7. Render Elements

      // Draw Bricks
      for (const brick of engine.bricks) {
        const hpRatio = brick.hp / brick.maxHp;
        ctx.fillStyle = brick.color;
        ctx.shadowColor = brick.color;
        ctx.shadowBlur = 6;

        ctx.globalAlpha = 0.3 + hpRatio * 0.7;
        ctx.fillRect(brick.x, brick.y, brick.width, brick.height);
        ctx.globalAlpha = 1.0;

        ctx.strokeStyle = '#080808';
        ctx.lineWidth = 1;
        ctx.strokeRect(brick.x, brick.y, brick.width, brick.height);

        // Brick Label / Crack pattern
        ctx.fillStyle = '#080808';
        ctx.font = '9px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(
          brick.type === 'BONUS' ? '★' : brick.type === 'SPECIAL' ? '◆' : `${brick.hp}`,
          brick.x + brick.width / 2,
          brick.y + brick.height / 2
        );
        ctx.shadowBlur = 0;
      }

      // Draw Power-Up Drops
      for (const item of engine.powerUps) {
        ctx.fillStyle = '#0D0D0D';
        ctx.fillRect(item.x, item.y, item.width, item.height);
        ctx.strokeStyle = item.color;
        ctx.lineWidth = 1;
        ctx.strokeRect(item.x, item.y, item.width, item.height);

        ctx.fillStyle = item.color;
        ctx.font = '8px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(item.label, item.x + item.width / 2, item.y + item.height / 2 + 1);
      }

      // Draw Lasers
      for (const laser of engine.lasers) {
        ctx.fillStyle = '#A78BFA';
        ctx.shadowColor = '#A78BFA';
        ctx.shadowBlur = 8;
        ctx.fillRect(laser.x - 1.5, laser.y, 3, 10);
        ctx.shadowBlur = 0;
      }

      // Draw Paddle
      ctx.fillStyle = engine.laserTimer > 0 ? '#A78BFA' : '#8AFF80';
      ctx.shadowColor = '#8AFF80';
      ctx.shadowBlur = 10;
      ctx.fillRect(engine.paddleX, engine.paddleY, engine.paddleWidth, engine.paddleHeight);

      // Paddle side caps
      ctx.fillStyle = '#FFCC66';
      ctx.fillRect(engine.paddleX, engine.paddleY, 4, engine.paddleHeight);
      ctx.fillRect(engine.paddleX + engine.paddleWidth - 4, engine.paddleY, 4, engine.paddleHeight);
      ctx.shadowBlur = 0;

      // Draw Balls
      for (const ball of engine.balls) {
        ctx.fillStyle = ball.color;
        ctx.shadowColor = ball.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // Draw Particles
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
  }, [highScore, initLevel]);

  // Keyboard Event Handlers
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;

      const state = engineRef.current.state;

      if (e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft') {
        if (state === 'PLAYING') e.preventDefault();
        engineRef.current.keys.left = true;
      } else if (e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight') {
        if (state === 'PLAYING') e.preventDefault();
        engineRef.current.keys.right = true;
      } else if (e.key === ' ' || e.code === 'Space') {
        if (state === 'PLAYING') {
          e.preventDefault();
          launchBall();
        } else if (state === 'READY' || state === 'GAMEOVER' || state === 'VICTORY') {
          e.preventDefault();
          startGame();
        }
      } else if (e.key === 'p' || e.key === 'P') {
        if (state === 'PLAYING' || state === 'PAUSED') {
          e.preventDefault();
          pauseGame();
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;

      if (e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft') {
        engineRef.current.keys.left = false;
      } else if (e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight') {
        engineRef.current.keys.right = false;
      } else if (e.key === ' ' || e.code === 'Space') {
        engineRef.current.keys.launch = false;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [launchBall, startGame]);

  // Canvas Mouse Move Handler
  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const mouseX = (e.clientX - rect.left) * scaleX;

    engineRef.current.mouseActive = true;
    engineRef.current.mouseX = mouseX;
  };

  const handleCanvasMouseLeave = () => {
    engineRef.current.mouseActive = false;
  };

  return (
    <div className="w-full flex flex-col items-center select-none font-mono">
      {/* Game Header HUD Bar */}
      <div className="w-full max-w-[650px] bg-[#0D0D0D] border border-[#2A2A2A] border-b-0 rounded-t-md p-3 flex items-center justify-between text-xs sm:text-sm text-[#E6E6E6]">
        {/* Score & Combo */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="text-[#777777]">SCORE:</span>
            <span className="text-[#8AFF80] font-bold tracking-wider text-glow-green">
              {score.toString().padStart(6, '0')}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-[#777777]">LIVES:</span>
            <span className="text-[#FF6B6B] flex items-center gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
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

        {/* Level, Powerup indicator & High Score */}
        <div className="flex items-center gap-4">
          {activePowerUp && (
            <div className="hidden xs:flex items-center gap-1 text-[#FFCC66] text-xs animate-pulse">
              <Zap size={13} />
              <span>[{activePowerUp}]</span>
            </div>
          )}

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
          onMouseMove={handleCanvasMouseMove}
          onMouseLeave={handleCanvasMouseLeave}
          className="w-full h-full object-contain block cursor-crosshair"
        />

        {/* READY Overlay Screen */}
        {gameState === 'READY' && (
          <div className="absolute inset-0 bg-[#080808]/90 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-center space-y-5 border border-[#2A2A2A]">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 text-[11px] text-[#FFCC66] border border-[#FFCC66]/30 bg-[#FFCC66]/10 px-2.5 py-0.5 rounded uppercase tracking-wider">
                <Layers size={13} />
                <span>ARCADE MODULE 03</span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-[#8AFF80] uppercase tracking-wider text-glow-green">
                BRICK BREAKER
              </h2>
              <p className="text-xs sm:text-sm text-[#777777] max-w-sm">
                Control the deflector paddle, break security matrix blocks, harvest power-up modules, and purge system firewalls!
              </p>
            </div>

            <div className="space-y-3">
              <button
                onClick={startGame}
                className="px-6 py-3 rounded bg-[#8AFF80]/15 hover:bg-[#8AFF80]/25 border border-[#8AFF80] text-[#8AFF80] font-mono text-sm font-bold flex items-center gap-2 transition-all cursor-pointer shadow-[0_0_15px_rgba(138,255,128,0.2)] mx-auto group"
              >
                <Play size={18} className="fill-[#8AFF80] group-hover:scale-110 transition-transform" />
                <span>[ INITIALIZE MATRIX RUN ]</span>
              </button>

              <div className="text-[11px] text-[#777777]">
                Or press <span className="text-[#FFCC66] font-bold">SPACE</span> to launch
              </div>
            </div>

            <div className="pt-2 border-t border-[#2A2A2A] w-full max-w-xs grid grid-cols-2 gap-2 text-[11px] text-[#E6E6E6]">
              <div>
                <span className="text-[#777777]">Paddle:</span> <kbd className="text-[#8AFF80]">← →</kbd> / <kbd className="text-[#8AFF80]">A D</kbd>
              </div>
              <div>
                <span className="text-[#777777]">Launch:</span> <kbd className="text-[#FFCC66]">SPACE</kbd>
              </div>
              <div>
                <span className="text-[#777777]">Pause:</span> <kbd className="text-[#E6E6E6]">P</kbd>
              </div>
              <div>
                <span className="text-[#777777]">Sound:</span> <kbd className="text-[#E6E6E6]">M</kbd>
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

        {/* LEVEL COMPLETE Overlay */}
        {gameState === 'LEVEL_COMPLETE' && (
          <div className="absolute inset-0 bg-[#080808]/90 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-center space-y-3 border border-[#8AFF80]/30">
            <div className="inline-flex items-center gap-1.5 text-[11px] text-[#FFCC66] border border-[#FFCC66]/40 bg-[#FFCC66]/10 px-2.5 py-0.5 rounded uppercase tracking-wider">
              <Sparkles size={13} />
              <span>{level % 5 === 0 ? 'MASTER MATRIX SECTOR PURGED' : 'SECURITY MATRIX CLEARED'}</span>
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#8AFF80] tracking-widest text-glow-green animate-pulse">
              LEVEL {level.toString().padStart(2, '0')} CLEARED!
            </div>
            <div className="text-xs text-[#FFCC66] font-mono font-bold">
              +{(500 + level * 100).toLocaleString()} WAVE BONUS PTS
            </div>
            <div className="text-xs text-[#777777] pt-1">
              INITIALIZING MATRIX WAVE {(level + 1).toString().padStart(2, '0')}...
            </div>
          </div>
        )}

        {/* VICTORY Overlay Screen */}
        {gameState === 'VICTORY' && (
          <div className="absolute inset-0 bg-[#080808]/95 flex flex-col items-center justify-center p-6 text-center space-y-4">
            <div className="inline-flex items-center gap-1.5 text-xs text-[#FFCC66] border border-[#FFCC66]/40 bg-[#FFCC66]/10 px-3 py-1 rounded">
              <Trophy size={16} />
              <span>ALL MATRIX LEVELS CLEARED</span>
            </div>
            <h3 className="text-2xl font-bold text-[#8AFF80]">SYSTEM PURGED MASTER!</h3>
            <div className="text-xs text-[#E6E6E6]">FINAL SCORE: <strong className="text-[#8AFF80]">{score}</strong></div>
            <button
              onClick={startGame}
              className="px-5 py-2.5 rounded bg-[#8AFF80]/20 hover:bg-[#8AFF80]/30 border border-[#8AFF80] text-[#8AFF80] text-xs font-bold cursor-pointer flex items-center gap-2"
            >
              <RotateCcw size={15} />
              <span>PLAY AGAIN</span>
            </button>
          </div>
        )}

        {/* GAME OVER Overlay Screen */}
        {gameState === 'GAMEOVER' && (
          <div className="absolute inset-0 bg-[#080808]/95 flex flex-col items-center justify-center p-6 text-center space-y-4 border border-[#FF6B6B]/40">
            <div className="text-2xl sm:text-3xl font-extrabold text-[#FF6B6B] uppercase tracking-wider">
              SYSTEM FAILURE
            </div>
            <div className="space-y-1 text-xs sm:text-sm text-[#777777]">
              <div>FINAL SCORE: <strong className="text-[#E6E6E6]">{score}</strong></div>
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
              <span>[ RESTART RUN ]</span>
            </button>
          </div>
        )}
      </div>

      {/* Controls Bar & Mobile Touch Buttons */}
      <div className="w-full max-w-[650px] bg-[#0D0D0D] border border-[#2A2A2A] border-t-0 rounded-b-md p-3 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        {/* Onscreen Mobile Touch Control Buttons */}
        <div className="flex items-center gap-2 w-full sm:w-auto justify-center">
          <button
            onTouchStart={() => { engineRef.current.touchLeft = true; }}
            onTouchEnd={() => { engineRef.current.touchLeft = false; }}
            onMouseDown={() => { engineRef.current.touchLeft = true; }}
            onMouseUp={() => { engineRef.current.touchLeft = false; }}
            className="px-4 py-2 bg-[#1A1A1A] hover:bg-[#252525] border border-[#2A2A2A] rounded text-[#E6E6E6] active:border-[#8AFF80] font-bold select-none cursor-pointer"
          >
            ◀ LEFT
          </button>

          <button
            onClick={launchBall}
            className="px-4 py-2 bg-[#8AFF80]/10 hover:bg-[#8AFF80]/20 border border-[#8AFF80]/40 rounded text-[#8AFF80] font-bold select-none cursor-pointer"
          >
            🚀 LAUNCH
          </button>

          <button
            onTouchStart={() => { engineRef.current.touchRight = true; }}
            onTouchEnd={() => { engineRef.current.touchRight = false; }}
            onMouseDown={() => { engineRef.current.touchRight = true; }}
            onMouseUp={() => { engineRef.current.touchRight = false; }}
            className="px-4 py-2 bg-[#1A1A1A] hover:bg-[#252525] border border-[#2A2A2A] rounded text-[#E6E6E6] active:border-[#8AFF80] font-bold select-none cursor-pointer"
          >
            RIGHT ▶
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
