import React, { useEffect, useRef } from 'react';

export interface NeuralNetworkBackgroundProps {
  density?: 'low' | 'medium' | 'high';
  speed?: number;
  interactive?: boolean;
}

type NodeType = 'DATA' | 'ML' | 'GENAI' | 'GEO' | 'API';

interface GraphNode {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  baseOpacity: number;
  currentOpacity: number;
  type: NodeType;
  layer: number; // 0 = background, 1 = middle, 2 = foreground
  active: boolean;
  activityTimer: number;
  label: string;
  showLabelTimer: number;
  hudText: string;
  color: string;
}

interface GraphConnection {
  from: GraphNode;
  to: GraphNode;
  dist: number;
  active: boolean;
  activityTimer: number;
}

interface DataPacket {
  fromNode: GraphNode;
  toNode: GraphNode;
  progress: number; // 0 to 1
  speed: number;
  color: string;
  size: number;
}

const TYPE_LABELS: Record<NodeType, string[]> = {
  DATA: ['DATA', 'INPUT', 'STREAM', 'VECTOR'],
  ML: ['MODEL', 'ML', 'FEATURE', 'EMBED'],
  GENAI: ['LLM', 'RAG', 'TOKEN', 'CONTEXT', 'INFERENCE'],
  GEO: ['GEO', 'LAT', 'LON', 'GRID', 'SPATIAL'],
  API: ['API', 'HTTP', 'SERVICE', 'DB'],
};

const HUD_METADATA_SAMPLES = [
  'LAT: 21.1458 LON: 79.0882',
  'VECTOR[128]',
  'EMBED: 0.82',
  'INFERENCE',
  'PACKET_07',
  'MODEL: ONLINE',
  'RAG_CONTEXT',
  'TOKENS: 4096',
  'GEO_GRID: 0.05m',
  'SYS.GRAPH: ACTIVE',
];

export const NeuralNetworkBackground: React.FC<NeuralNetworkBackgroundProps> = ({
  interactive = true,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Check prefers-reduced-motion preference
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const isReducedMotion = reducedMotionQuery.matches;

    let animFrameId: number;
    let width = 0;
    let height = 0;
    let dpr = 1;

    // Mouse tracking ref state
    const mouse = {
      x: -1000,
      y: -1000,
      targetX: -1000,
      targetY: -1000,
      active: false,
    };

    let scrollY = window.scrollY;

    // Engine state persistent refs
    let nodes: GraphNode[] = [];
    let packets: DataPacket[] = [];
    let lastCascadeTime = performance.now();
    let nextCascadeDelay = 9000 + Math.random() * 6000; // 9 to 15 seconds
    let lastPacketTime = performance.now();

    const getRandomType = (): NodeType => {
      const types: NodeType[] = ['DATA', 'ML', 'GENAI', 'GEO', 'API'];
      return types[Math.floor(Math.random() * types.length)];
    };

    const getRandomLabel = (type: NodeType): string => {
      const list = TYPE_LABELS[type];
      return list[Math.floor(Math.random() * list.length)];
    };

    const getRandomHud = (): string => {
      return HUD_METADATA_SAMPLES[Math.floor(Math.random() * HUD_METADATA_SAMPLES.length)];
    };

    // Initialize Network Graph Nodes
    const initNodes = () => {
      nodes = [];
      packets = [];

      // Determine node count based on screen width
      const isMobile = width < 640;
      const isTablet = width >= 640 && width < 1024;
      const count = isMobile ? 24 : isTablet ? 40 : 58;

      for (let i = 0; i < count; i++) {
        // Distribute layers: 30% background (0), 50% middle (1), 20% foreground (2)
        const randLayer = Math.random();
        const layer = randLayer < 0.3 ? 0 : randLayer < 0.8 ? 1 : 2;

        const type = getRandomType();
        const isAmber = Math.random() < 0.15; // 15% amber accent nodes
        const color = isAmber ? '#FFCC66' : '#8AFF80';

        // Layer attributes
        const radius = layer === 0 ? 1.2 : layer === 1 ? 2.0 : 2.8;
        const baseOpacity = layer === 0 ? 0.12 : layer === 1 ? 0.28 : 0.45;
        const speedMult = layer === 0 ? 0.25 : layer === 1 ? 0.5 : 0.85;

        const vx = (Math.random() - 0.5) * 0.4 * speedMult;
        const vy = (Math.random() - 0.5) * 0.4 * speedMult;

        nodes.push({
          id: i,
          x: Math.random() * width,
          y: Math.random() * height,
          vx,
          vy,
          radius,
          baseOpacity,
          currentOpacity: baseOpacity,
          type,
          layer,
          active: false,
          activityTimer: 0,
          label: getRandomLabel(type),
          showLabelTimer: 0,
          hudText: getRandomHud(),
          color,
        });
      }
    };

    const handleResize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.scale(dpr, dpr);
      initNodes();
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!interactive) return;
      mouse.targetX = e.clientX;
      mouse.targetY = e.clientY;
      mouse.active = true;
    };

    const handleMouseLeave = () => {
      mouse.active = false;
      mouse.targetX = -1000;
      mouse.targetY = -1000;
    };

    const handleScroll = () => {
      scrollY = window.scrollY;
    };

    // Calculate dynamic connections between nearby nodes
    const getConnections = (): GraphConnection[] => {
      const connections: GraphConnection[] = [];
      const maxDist = width < 640 ? 130 : 180;

      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const n1 = nodes[i];
          const n2 = nodes[j];

          // Calculate distance considering subtle layer depth vertical offset
          const dy1 = n1.y - scrollY * (0.02 + n1.layer * 0.02);
          const dy2 = n2.y - scrollY * (0.02 + n2.layer * 0.02);
          const dx = n1.x - n2.x;
          const dy = dy1 - dy2;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < maxDist) {
            const isConnActive = n1.active || n2.active;
            connections.push({
              from: n1,
              to: n2,
              dist,
              active: isConnActive,
              activityTimer: Math.max(n1.activityTimer, n2.activityTimer),
            });
          }
        }
      }
      return connections;
    };

    // Spawn a data packet traveling between two connected nodes
    const spawnPacket = (fromNode: GraphNode, toNode: GraphNode, colorOverride?: string) => {
      if (packets.length >= 6) return; // Cap simultaneous active packets
      packets.push({
        fromNode,
        toNode,
        progress: 0,
        speed: 0.012 + Math.random() * 0.018,
        color: colorOverride || (Math.random() < 0.2 ? '#FFCC66' : '#8AFF80'),
        size: 2.2,
      });
    };

    // Trigger System Processing Cascade Event (Chain Reaction)
    const triggerSystemCascade = () => {
      if (nodes.length < 5) return;
      // Select a start node randomly
      const startIdx = Math.floor(Math.random() * nodes.length);
      const startNode = nodes[startIdx];

      // Find path of 3-4 connected nodes
      const path: GraphNode[] = [startNode];
      let current = startNode;

      for (let step = 0; step < 3; step++) {
        const neighbors = nodes.filter((n) => {
          if (path.includes(n)) return false;
          const dx = n.x - current.x;
          const dy = n.y - current.y;
          return Math.sqrt(dx * dx + dy * dy) < 200;
        });

        if (neighbors.length === 0) break;
        const nextNode = neighbors[Math.floor(Math.random() * neighbors.length)];
        path.push(nextNode);
        current = nextNode;
      }

      // Sequentially activate nodes in the path with delayed cascade
      path.forEach((node, idx) => {
        setTimeout(() => {
          node.active = true;
          node.activityTimer = 1200;
          node.showLabelTimer = 1800;
          node.hudText = idx === 0 ? 'INPUT_STREAM' : idx === path.length - 1 ? 'INFERENCE_COMPLETE' : 'MODEL_COMPUTE';
          node.color = idx % 2 === 0 ? '#8AFF80' : '#FFCC66';

          if (idx < path.length - 1) {
            spawnPacket(node, path[idx + 1], '#FFCC66');
          }
        }, idx * 280);
      });
    };

    // Main Render Loop
    const render = (now: number) => {
      // Clear canvas (transparent to let page background show cleanly)
      ctx.clearRect(0, 0, width, height);

      // Smooth mouse interpolation
      mouse.x += (mouse.targetX - mouse.x) * 0.1;
      mouse.y += (mouse.targetY - mouse.y) * 0.1;

      // 1. Update Nodes Positions & States
      nodes.forEach((node) => {
        if (!isReducedMotion) {
          node.x += node.vx;
          node.y += node.vy;

          // Screen edge bouncing
          if (node.x < -20) node.x = width + 20;
          if (node.x > width + 20) node.x = -20;
          if (node.y < -20) node.y = height + 20;
          if (node.y > height + 20) node.y = -20;
        }

        // Mouse proximity interaction (subtle attraction)
        let mouseDist = 9999;
        if (mouse.active) {
          const renderY = node.y - scrollY * (0.02 + node.layer * 0.02);
          const mdx = mouse.x - node.x;
          const mdy = mouse.y - renderY;
          mouseDist = Math.sqrt(mdx * mdx + mdy * mdy);

          if (mouseDist < 180 && !isReducedMotion) {
            const force = (180 - mouseDist) / 180;
            node.x += (mdx / mouseDist) * force * 0.35;
            node.y += (mdy / mouseDist) * force * 0.35;
          }
        }

        // Activity Timers Decay
        if (node.activityTimer > 0) {
          node.activityTimer -= 16;
          if (node.activityTimer <= 0) {
            node.active = false;
          }
        }

        if (node.showLabelTimer > 0) {
          node.showLabelTimer -= 16;
        }

        // Random Ambient Node Activation (occasional pulse)
        if (!isReducedMotion && Math.random() < 0.0012 && !node.active) {
          node.active = true;
          node.activityTimer = 800 + Math.random() * 700;
          if (Math.random() < 0.3) {
            node.showLabelTimer = 1400;
            node.hudText = getRandomHud();
          }
        }

        // Calculate opacity based on activity and mouse proximity
        const mouseHighlight = mouseDist < 160 ? (160 - mouseDist) / 160 * 0.35 : 0;
        const activeBonus = node.active ? 0.45 : 0;
        node.currentOpacity = Math.min(0.9, node.baseOpacity + activeBonus + mouseHighlight);
      });

      // 2. Periodic Network Events & Ambient Packets
      if (!isReducedMotion) {
        if (now - lastCascadeTime > nextCascadeDelay) {
          lastCascadeTime = now;
          nextCascadeDelay = 9000 + Math.random() * 6000;
          triggerSystemCascade();
        }

        if (now - lastPacketTime > 2500 && Math.random() < 0.4) {
          lastPacketTime = now;
          const activeNodes = nodes.filter((n) => n.active || n.layer > 0);
          if (activeNodes.length >= 2) {
            const n1 = activeNodes[Math.floor(Math.random() * activeNodes.length)];
            const n2Candidates = nodes.filter((n) => n.id !== n1.id && Math.hypot(n.x - n1.x, n.y - n1.y) < 180);
            if (n2Candidates.length > 0) {
              const n2 = n2Candidates[Math.floor(Math.random() * n2Candidates.length)];
              spawnPacket(n1, n2);
            }
          }
        }
      }

      // 3. Render Connections / Edges
      const connections = getConnections();
      connections.forEach((conn) => {
        const renderY1 = conn.from.y - scrollY * (0.02 + conn.from.layer * 0.02);
        const renderY2 = conn.to.y - scrollY * (0.02 + conn.to.layer * 0.02);

        const maxDist = width < 640 ? 130 : 180;
        const distAlpha = (1 - conn.dist / maxDist);

        let alpha = 0;
        let strokeStyle = 'rgba(95, 175, 95, ';

        if (conn.from.active && conn.to.active) {
          alpha = Math.min(0.55, distAlpha * 0.6);
          strokeStyle = conn.from.color === '#FFCC66' || conn.to.color === '#FFCC66'
            ? 'rgba(255, 204, 102, '
            : 'rgba(138, 255, 128, ';
        } else if (conn.from.active || conn.to.active) {
          alpha = Math.min(0.35, distAlpha * 0.4);
          strokeStyle = 'rgba(138, 255, 128, ';
        } else {
          alpha = Math.min(0.14, distAlpha * 0.18 * (conn.from.baseOpacity + conn.to.baseOpacity));
          strokeStyle = 'rgba(95, 175, 95, ';
        }

        if (alpha > 0.01) {
          ctx.beginPath();
          ctx.moveTo(conn.from.x, renderY1);
          ctx.lineTo(conn.to.x, renderY2);
          ctx.strokeStyle = `${strokeStyle}${alpha.toFixed(3)})`;
          ctx.lineWidth = conn.from.active || conn.to.active ? 1.2 : 0.8;
          ctx.stroke();
        }
      });

      // 4. Update & Render Data Packets
      for (let i = packets.length - 1; i >= 0; i--) {
        const p = packets[i];
        if (!isReducedMotion) {
          p.progress += p.speed;
        }

        if (p.progress >= 1) {
          // Packet reached target node -> trigger destination pulse
          p.toNode.active = true;
          p.toNode.activityTimer = 600;
          packets.splice(i, 1);
          continue;
        }

        const renderYFrom = p.fromNode.y - scrollY * (0.02 + p.fromNode.layer * 0.02);
        const renderYTo = p.toNode.y - scrollY * (0.02 + p.toNode.layer * 0.02);

        const px = p.fromNode.x + (p.toNode.x - p.fromNode.x) * p.progress;
        const py = renderYFrom + (renderYTo - renderYFrom) * p.progress;

        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // 5. Render Nodes & Temporary HUD Labels
      nodes.forEach((node) => {
        const renderY = node.y - scrollY * (0.02 + node.layer * 0.02);

        // Node Circle
        ctx.fillStyle = node.color;
        ctx.globalAlpha = node.currentOpacity;

        if (node.active) {
          ctx.shadowColor = node.color;
          ctx.shadowBlur = 8;
        }

        ctx.beginPath();
        ctx.arc(node.x, renderY, node.active ? node.radius * 1.4 : node.radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1.0;

        // Micro HUD Metadata Labels (Temporary on activation)
        if (node.showLabelTimer > 0 || (node.active && node.layer === 2)) {
          const labelAlpha = Math.min(0.7, (node.showLabelTimer > 0 ? node.showLabelTimer / 1000 : 0.6));
          if (labelAlpha > 0.05) {
            ctx.font = '9px "JetBrains Mono", monospace';
            ctx.fillStyle = node.color;
            ctx.globalAlpha = labelAlpha;

            // Main Label
            ctx.fillText(`[${node.label}]`, node.x + 8, renderY - 4);

            // Sub Metadata HUD line
            if (node.hudText && node.layer === 2) {
              ctx.fillStyle = '#777777';
              ctx.fillText(node.hudText, node.x + 8, renderY + 8);
            }

            ctx.globalAlpha = 1.0;
          }
        }
      });

      // Continue Animation Loop
      if (!document.hidden) {
        animFrameId = requestAnimationFrame(render);
      }
    };

    // Pause animation when tab is not visible to preserve battery/cpu
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        lastCascadeTime = performance.now();
        animFrameId = requestAnimationFrame(render);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('scroll', handleScroll);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    animFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animFrameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [interactive]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden"
      aria-hidden="true"
    />
  );
};
