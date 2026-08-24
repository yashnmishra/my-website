import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Play, RotateCcw, Pause, Sparkles, Trophy, Volume2, VolumeX } from 'lucide-react';
import {
  playShootSound,
  playHitSound,
  playExplosionSound,
  playVictorySound,
  playGameOverSound,
  isAudioMuted,
  toggleAudioMute,
} from '../utils/arcadeAudio';

type GameState = 'READY' | 'PLAYING' | 'PAUSED' | 'GAMEOVER';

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

interface Projectile {
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
  color: string;
}

interface Enemy {
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
  type: 'scout' | 'fast' | 'heavy';
  hp: number;
  maxHp: number;
  speed: number;
  color: string;
  scoreValue: number;
  sprite: number[][];
}

// Pixel matrix definitions (8x8 grids)
const PLAYER_SPRITE = [
  [0, 0, 0, 1, 1, 0, 0, 0],
  [0, 0, 1, 1, 1, 1, 0, 0],
  [0, 0, 1, 1, 1, 1, 0, 0],
  [0, 1, 1, 1, 1, 1, 1, 0],
  [1, 1, 0, 1, 1, 0, 1, 1],
  [1, 1, 1, 1, 1, 1, 1, 1],
  [1, 0, 1, 0, 0, 1, 0, 1],
  [0, 0, 1, 0, 0, 1, 0, 0],
];

const SCOUT_SPRITE = [
  [0, 0, 1, 0, 0, 1, 0, 0],
  [0, 0, 0, 1, 1, 0, 0, 0],
  [0, 1, 1, 1, 1, 1, 1, 0],
  [1, 1, 0, 1, 1, 0, 1, 1],
  [1, 1, 1, 1, 1, 1, 1, 1],
  [0, 1, 0, 1, 1, 0, 1, 0],
  [1, 0, 0, 0, 0, 0, 0, 1],
  [0, 1, 0, 0, 0, 0, 1, 0],
];

const FAST_SPRITE = [
  [0, 1, 0, 0, 0, 0, 1, 0],
  [1, 1, 1, 0, 0, 1, 1, 1],
  [1, 1, 1, 1, 1, 1, 1, 1],
  [0, 1, 1, 1, 1, 1, 1, 0],
  [0, 0, 1, 1, 1, 1, 0, 0],
  [0, 0, 0, 1, 1, 0, 0, 0],
  [0, 0, 1, 0, 0, 1, 0, 0],
  [0, 1, 0, 0, 0, 0, 1, 0],
];

const HEAVY_SPRITE = [
  [1, 1, 0, 0, 0, 0, 1, 1],
  [1, 1, 1, 1, 1, 1, 1, 1],
  [1, 0, 1, 1, 1, 1, 0, 1],
  [1, 1, 1, 1, 1, 1, 1, 1],
  [0, 1, 1, 1, 1, 1, 1, 0],
  [0, 0, 1, 0, 0, 1, 0, 0],
  [0, 1, 0, 1, 1, 0, 1, 0],
  [1, 0, 0, 0, 0, 0, 0, 1],
];

export const ArcadeGame: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // React state for HUD rendering overlay
  const [gameState, setGameState] = useState<GameState>('READY');
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [wave, setWave] = useState(1);
  const [highScore, setHighScore] = useState<number>(() => {
    const saved = localStorage.getItem('yash_arcade_highscore');
    return saved ? parseInt(saved, 10) : 0;
  });
  const [isNewHigh, setIsNewHigh] = useState(false);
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

  // Game Engine Mutable Refs (to avoid frame drop from state updates)
  const engineRef = useRef({
    state: 'READY' as GameState,
    playerX: 300,
    playerY: 380,
    playerWidth: 32,
    playerHeight: 32,
    playerSpeed: 5,
    lastShotTime: 0,
    shotCooldown: 180, // ms
    keys: { left: false, right: false, shoot: false },
    touchLeft: false,
    touchRight: false,
    touchShoot: false,
    projectiles: [] as Projectile[],
    enemies: [] as Enemy[],
    particles: [] as Particle[],
    score: 0,
    lives: 3,
    wave: 1,
    lastSpawnTime: 0,
    spawnInterval: 1400, // ms
    nextEnemyId: 1,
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

  // Helper to add explosion particles
  const spawnExplosion = (x: number, y: number, color: string, count = 12) => {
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
        maxLife: 20 + Math.random() * 20,
      });
    }
  };

  // Start / Reset Game
  const startGame = useCallback(() => {
    const canvas = canvasRef.current;
    const width = canvas ? canvas.width : 600;
    const height = canvas ? canvas.height : 420;

    engineRef.current = {
      state: 'PLAYING',
      playerX: width / 2 - 16,
      playerY: height - 48,
      playerWidth: 32,
      playerHeight: 32,
      playerSpeed: 5,
      lastShotTime: 0,
      shotCooldown: 180,
      keys: { left: false, right: false, shoot: false },
      touchLeft: false,
      touchRight: false,
      touchShoot: false,
      projectiles: [],
      enemies: [],
      particles: [],
      score: 0,
      lives: 3,
      wave: 1,
      lastSpawnTime: performance.now(),
      spawnInterval: 1400,
      nextEnemyId: 1,
      screenShake: 0,
    };

    setScore(0);
    setLives(3);
    setWave(1);
    setIsNewHigh(false);
    setGameState('PLAYING');
    playVictorySound();
  }, []);

  const pauseGame = () => {
    if (engineRef.current.state === 'PLAYING') {
      engineRef.current.state = 'PAUSED';
      setGameState('PAUSED');
    } else if (engineRef.current.state === 'PAUSED') {
      engineRef.current.state = 'PLAYING';
      setGameState('PLAYING');
    }
  };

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

      // Handle Canvas Shake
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

      // Draw subtle retro CRT grid lines in background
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
        // 2. Handle Player Input Movement
        const moveLeft = engine.keys.left || engine.touchLeft;
        const moveRight = engine.keys.right || engine.touchRight;

        if (moveLeft) {
          engine.playerX = Math.max(8, engine.playerX - engine.playerSpeed);
        }
        if (moveRight) {
          engine.playerX = Math.min(width - engine.playerWidth - 8, engine.playerX + engine.playerSpeed);
        }

        // 3. Handle Player Shooting
        const isShooting = engine.keys.shoot || engine.touchShoot;
        if (isShooting && now - engine.lastShotTime > engine.shotCooldown) {
          engine.lastShotTime = now;
          playShootSound();
          engine.projectiles.push({
            x: engine.playerX + engine.playerWidth / 2 - 2,
            y: engine.playerY,
            width: 4,
            height: 10,
            speed: 8,
            color: '#8AFF80',
          });
        }

        // 4. Update Difficulty & Wave Progression
        const currentWave = Math.floor(engine.score / 150) + 1;
        if (currentWave !== engine.wave) {
          engine.wave = currentWave;
          setWave(currentWave);
          engine.spawnInterval = Math.max(500, 1400 - (currentWave - 1) * 150);
        }

        // 5. Spawn Enemies
        if (now - engine.lastSpawnTime > engine.spawnInterval) {
          engine.lastSpawnTime = now;
          const rand = Math.random();
          let type: 'scout' | 'fast' | 'heavy' = 'scout';
          let hp = 1;
          let speed = 1.5 + Math.min(2.5, currentWave * 0.2);
          let color = '#FFCC66';
          let scoreValue = 10;
          let sprite = SCOUT_SPRITE;
          let eWidth = 28;
          let eHeight = 28;

          if (rand > 0.75) {
            type = 'heavy';
            hp = 3;
            speed = 0.9 + Math.min(1.2, currentWave * 0.1);
            color = '#A78BFA';
            scoreValue = 50;
            sprite = HEAVY_SPRITE;
            eWidth = 36;
            eHeight = 36;
          } else if (rand > 0.45) {
            type = 'fast';
            hp = 1;
            speed = 2.8 + Math.min(2.0, currentWave * 0.3);
            color = '#FF6B6B';
            scoreValue = 20;
            sprite = FAST_SPRITE;
            eWidth = 24;
            eHeight = 24;
          }

          const spawnX = Math.random() * (width - eWidth - 32) + 16;
          engine.enemies.push({
            id: engine.nextEnemyId++,
            x: spawnX,
            y: -eHeight,
            width: eWidth,
            height: eHeight,
            type,
            hp,
            maxHp: hp,
            speed,
            color,
            scoreValue,
            sprite,
          });
        }

        // 6. Update Projectiles
        for (let i = engine.projectiles.length - 1; i >= 0; i--) {
          const p = engine.projectiles[i];
          p.y -= p.speed;
          if (p.y + p.height < 0) {
            engine.projectiles.splice(i, 1);
          }
        }

        // 7. Update Enemies & Collision Logic
        for (let i = engine.enemies.length - 1; i >= 0; i--) {
          const enemy = engine.enemies[i];
          enemy.y += enemy.speed;

          // Check hit by projectiles
          for (let j = engine.projectiles.length - 1; j >= 0; j--) {
            const proj = engine.projectiles[j];
            if (
              proj.x < enemy.x + enemy.width &&
              proj.x + proj.width > enemy.x &&
              proj.y < enemy.y + enemy.height &&
              proj.y + proj.height > enemy.y
            ) {
              // Hit!
              engine.projectiles.splice(j, 1);
              enemy.hp -= 1;
              spawnExplosion(proj.x, proj.y, '#8AFF80', 4);

              if (enemy.hp <= 0) {
                // Destroy enemy
                playExplosionSound();
                spawnExplosion(
                  enemy.x + enemy.width / 2,
                  enemy.y + enemy.height / 2,
                  enemy.color,
                  14
                );
                engine.score += enemy.scoreValue;
                setScore(engine.score);
                engine.enemies.splice(i, 1);

                // Update local High Score dynamically
                if (engine.score > highScore) {
                  setHighScore(engine.score);
                  localStorage.setItem('yash_arcade_highscore', engine.score.toString());
                  setIsNewHigh(true);
                }
                break;
              } else {
                playHitSound();
              }
            }
          }

          // Check enemy reaching bottom or colliding with player
          if (
            enemy.y + enemy.height >= engine.playerY &&
            enemy.x < engine.playerX + engine.playerWidth &&
            enemy.x + enemy.width > engine.playerX
          ) {
            // Player Collision!
            playExplosionSound();
            spawnExplosion(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, '#FF6B6B', 16);
            spawnExplosion(engine.playerX + engine.playerWidth / 2, engine.playerY + engine.playerHeight / 2, '#8AFF80', 16);
            engine.enemies.splice(i, 1);
            engine.lives -= 1;
            setLives(engine.lives);
            engine.screenShake = 12;

            if (engine.lives <= 0) {
              engine.state = 'GAMEOVER';
              setGameState('GAMEOVER');
              playGameOverSound();
            }
          } else if (enemy.y > height) {
            // Reached bottom safely -> lose 1 life
            playExplosionSound();
            engine.enemies.splice(i, 1);
            engine.lives -= 1;
            setLives(engine.lives);
            engine.screenShake = 8;
            spawnExplosion(enemy.x + enemy.width / 2, height - 10, '#FF6B6B', 8);

            if (engine.lives <= 0) {
              engine.state = 'GAMEOVER';
              setGameState('GAMEOVER');
              playGameOverSound();
            }
          }
        }

        // 8. Update Particles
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

      // 9. Draw Elements
      // Draw Projectiles
      ctx.shadowColor = '#8AFF80';
      ctx.shadowBlur = 6;
      for (const p of engine.projectiles) {
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, p.width, p.height);
      }
      ctx.shadowBlur = 0;

      // Draw Enemies
      for (const e of engine.enemies) {
        ctx.shadowColor = e.color;
        ctx.shadowBlur = 4;
        drawSprite(ctx, e.sprite, e.x, e.y, e.width, e.height, e.color);
        ctx.shadowBlur = 0;

        // Draw hp bar for heavy enemies
        if (e.type === 'heavy' && e.hp < e.maxHp) {
          ctx.fillStyle = '#2A2A2A';
          ctx.fillRect(e.x, e.y - 6, e.width, 3);
          ctx.fillStyle = '#A78BFA';
          ctx.fillRect(e.x, e.y - 6, (e.width * e.hp) / e.maxHp, 3);
        }
      }

      // Draw Particles
      for (const pt of engine.particles) {
        const alpha = 1 - pt.life / pt.maxLife;
        ctx.fillStyle = pt.color;
        ctx.globalAlpha = alpha;
        ctx.fillRect(pt.x, pt.y, pt.size, pt.size);
      }
      ctx.globalAlpha = 1.0;

      // Draw Player Spaceship (if alive or playing)
      if (engine.state === 'PLAYING' || engine.state === 'PAUSED') {
        ctx.shadowColor = '#8AFF80';
        ctx.shadowBlur = 8;
        drawSprite(
          ctx,
          PLAYER_SPRITE,
          engine.playerX,
          engine.playerY,
          engine.playerWidth,
          engine.playerHeight,
          '#8AFF80'
        );
        ctx.shadowBlur = 0;

        // Thruster animated glow
        if (Math.random() > 0.3) {
          ctx.fillStyle = '#FFCC66';
          ctx.fillRect(
            engine.playerX + engine.playerWidth / 2 - 3,
            engine.playerY + engine.playerHeight,
            6,
            4 + Math.random() * 4
          );
        }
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
  }, [highScore]);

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

      if (e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft') {
        if (state === 'PLAYING') e.preventDefault();
        engineRef.current.keys.left = true;
      } else if (e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight') {
        if (state === 'PLAYING') e.preventDefault();
        engineRef.current.keys.right = true;
      } else if (e.key === ' ' || e.code === 'Space') {
        if (state === 'PLAYING') {
          e.preventDefault();
          engineRef.current.keys.shoot = true;
        } else if (state === 'READY' || state === 'GAMEOVER') {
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

    const handleKeyUp = (e: KeyboardEvent) => {
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA'
      ) {
        return;
      }

      if (e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft') {
        engineRef.current.keys.left = false;
      } else if (e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight') {
        engineRef.current.keys.right = false;
      } else if (e.key === ' ' || e.code === 'Space') {
        engineRef.current.keys.shoot = false;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [startGame]);

  return (
    <div className="w-full flex flex-col items-center select-none font-mono">
      {/* Game Window Header HUD Bar */}
      <div className="w-full max-w-[650px] bg-[#0D0D0D] border border-[#2A2A2A] border-b-0 rounded-t-md p-3 flex items-center justify-between text-xs sm:text-sm text-[#E6E6E6]">
        {/* Score & Lives */}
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

        {/* High Score & Wave */}
        <div className="flex items-center gap-4">
          <div className="hidden xs:flex items-center gap-1">
            <Trophy size={13} className="text-[#FFCC66]" />
            <span className="text-[#777777]">HIGH:</span>
            <span className="text-[#FFCC66] font-semibold">
              {highScore.toString().padStart(6, '0')}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <span className="text-[#777777]">WAVE:</span>
            <span className="text-[#8AFF80] font-bold">{wave}</span>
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

      {/* Canvas Area Container */}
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
              <div className="inline-flex items-center gap-1.5 text-[11px] text-[#5FAF5F] border border-[#5FAF5F]/30 bg-[#5FAF5F]/10 px-2.5 py-0.5 rounded uppercase tracking-wider">
                <Sparkles size={13} />
                <span>TERMINAL_ARCADE // V1.0</span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-[#8AFF80] uppercase tracking-wider text-glow-green">
                SYS.DEFENSE
              </h2>
              <p className="text-xs sm:text-sm text-[#777777] max-w-sm">
                Rogue data packets are attacking the terminal node. Pilot your green vessel to defend the resume architecture!
              </p>
            </div>

            <div className="space-y-3">
              <button
                onClick={startGame}
                className="px-6 py-3 rounded bg-[#8AFF80]/15 hover:bg-[#8AFF80]/25 border border-[#8AFF80] text-[#8AFF80] font-mono text-sm font-bold flex items-center gap-2 transition-all cursor-pointer shadow-[0_0_15px_rgba(138,255,128,0.2)] mx-auto group"
              >
                <Play size={18} className="fill-[#8AFF80] group-hover:scale-110 transition-transform" />
                <span>[ INITIALIZE GAME ]</span>
              </button>

              <div className="text-[11px] text-[#777777]">
                Or press <span className="text-[#FFCC66] font-bold">SPACE</span> to launch
              </div>
            </div>

            {/* Quick Controls guide */}
            <div className="pt-2 border-t border-[#2A2A2A] w-full max-w-xs grid grid-cols-2 gap-2 text-[11px] text-[#E6E6E6]">
              <div>
                <span className="text-[#777777]">Move:</span>{' '}
                <span className="text-[#FFCC66]">A / D / ← →</span>
              </div>
              <div>
                <span className="text-[#777777]">Shoot:</span>{' '}
                <span className="text-[#FFCC66]">SPACE</span>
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

        {/* GAME OVER Overlay Screen */}
        {gameState === 'GAMEOVER' && (
          <div className="absolute inset-0 bg-[#080808]/92 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-center space-y-5 border border-[#FF6B6B]/40">
            <div className="space-y-1">
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#FF6B6B] uppercase tracking-widest">
                SYSTEM CRASHED
              </h2>
              <div className="text-xs text-[#777777]">GAME OVER</div>
            </div>

            {isNewHigh && (
              <div className="inline-flex items-center gap-1.5 text-xs text-[#FFCC66] border border-[#FFCC66] bg-[#FFCC66]/10 px-3 py-1 rounded font-bold animate-bounce">
                <Trophy size={14} />
                <span>NEW HIGH SCORE!</span>
              </div>
            )}

            <div className="bg-[#0D0D0D] border border-[#2A2A2A] rounded p-3 w-full max-w-xs space-y-1 text-xs">
              <div className="flex justify-between text-[#777777]">
                <span>FINAL SCORE:</span>
                <span className="text-[#8AFF80] font-bold">{score}</span>
              </div>
              <div className="flex justify-between text-[#777777]">
                <span>HIGH SCORE:</span>
                <span className="text-[#FFCC66] font-bold">{highScore}</span>
              </div>
              <div className="flex justify-between text-[#777777]">
                <span>WAVE REACHED:</span>
                <span className="text-[#E6E6E6] font-bold">{wave}</span>
              </div>
            </div>

            <div className="space-y-2">
              <button
                onClick={startGame}
                className="px-6 py-2.5 rounded bg-[#8AFF80]/15 hover:bg-[#8AFF80]/25 border border-[#8AFF80] text-[#8AFF80] font-mono text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer shadow-[0_0_12px_rgba(138,255,128,0.2)] mx-auto"
              >
                <RotateCcw size={16} />
                <span>[ REBOOT SYSTEM ]</span>
              </button>
              <div className="text-[11px] text-[#777777]">
                Press <span className="text-[#FFCC66] font-bold">SPACE</span> to play again
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Touch Control Pad (Visible on mobile/touch screens) */}
      <div className="w-full max-w-[650px] bg-[#0D0D0D] border border-[#2A2A2A] border-t-0 rounded-b-md p-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            onMouseDown={() => (engineRef.current.touchLeft = true)}
            onMouseUp={() => (engineRef.current.touchLeft = false)}
            onTouchStart={(e) => {
              e.preventDefault();
              engineRef.current.touchLeft = true;
            }}
            onTouchEnd={(e) => {
              e.preventDefault();
              engineRef.current.touchLeft = false;
            }}
            className="w-12 h-10 rounded bg-[#080808] border border-[#2A2A2A] active:border-[#8AFF80] text-[#8AFF80] font-bold flex items-center justify-center cursor-pointer text-sm"
            aria-label="Move Left"
          >
            ←
          </button>
          <button
            onMouseDown={() => (engineRef.current.touchRight = true)}
            onMouseUp={() => (engineRef.current.touchRight = false)}
            onTouchStart={(e) => {
              e.preventDefault();
              engineRef.current.touchRight = true;
            }}
            onTouchEnd={(e) => {
              e.preventDefault();
              engineRef.current.touchRight = false;
            }}
            className="w-12 h-10 rounded bg-[#080808] border border-[#2A2A2A] active:border-[#8AFF80] text-[#8AFF80] font-bold flex items-center justify-center cursor-pointer text-sm"
            aria-label="Move Right"
          >
            →
          </button>
        </div>

        <button
          onMouseDown={() => (engineRef.current.touchShoot = true)}
          onMouseUp={() => (engineRef.current.touchShoot = false)}
          onTouchStart={(e) => {
            e.preventDefault();
            engineRef.current.touchShoot = true;
          }}
          onTouchEnd={(e) => {
            e.preventDefault();
            engineRef.current.touchShoot = false;
          }}
          className="flex-1 max-w-[200px] h-10 rounded bg-[#8AFF80]/10 border border-[#5FAF5F] active:bg-[#8AFF80]/30 text-[#8AFF80] font-bold text-xs flex items-center justify-center gap-1 cursor-pointer"
          aria-label="Fire Weapon"
        >
          <span>🔥 FIRE</span>
        </button>

        <button
          onClick={pauseGame}
          className="w-10 h-10 rounded bg-[#080808] border border-[#2A2A2A] text-[#777777] hover:text-[#E6E6E6] flex items-center justify-center cursor-pointer"
          title="Pause game"
          aria-label="Pause game"
        >
          <Pause size={14} />
        </button>
      </div>
    </div>
  );
};
