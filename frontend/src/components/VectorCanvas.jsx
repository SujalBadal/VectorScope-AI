import React, { useRef, useEffect, useState } from 'react';

const COLORS = ['#00e5ff', '#d061ff', '#ffe600', '#00ff88', '#ff007b', '#00f2ff'];

const VectorCanvas = ({ data, queryState }) => {
  const canvasRef = useRef(null);
  const [hoveredNode, setHoveredNode] = useState(null);
  const [mousePos, setMousePos] = useState({ x: -1000, y: -1000 });
  const pointsRef = useRef([]);
  const queryNodeRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    const resizeCanvas = () => {
      const rect = canvas.parentElement.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
    };
    
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const PADDING = 50;

    const projectToScreen = (rawX, rawY, bounds, canvasWidth, canvasHeight) => {
      const dx = bounds.maxX - bounds.minX;
      const dy = bounds.maxY - bounds.minY;
      
      // 1. Division by zero fallback explicitly to center
      const x_norm = dx === 0 ? 0.5 : (rawX - bounds.minX) / dx;
      const y_norm = dy === 0 ? 0.5 : (rawY - bounds.minY) / dy;

      // 3. Force visibility check early return
      if (isNaN(x_norm) || isNaN(y_norm)) {
        console.warn("Invalid point skipped", rawX, rawY);
        return null; // Return null so we can filter safely
      }

      let canvasX = PADDING + x_norm * (canvasWidth - 2 * PADDING);
      let canvasY = PADDING + y_norm * (canvasHeight - 2 * PADDING);

      // 4. Spread overlapping jitter to separate completely identical semantic groupings
      canvasX += (Math.random() - 0.5) * 15;
      canvasY += (Math.random() - 0.5) * 15;

      // 5. Final rigid clamping against the real padding
      canvasX = Math.max(PADDING, Math.min(canvasWidth - PADDING, canvasX));
      canvasY = Math.max(PADDING, Math.min(canvasHeight - PADDING, canvasY));

      return { x: canvasX, y: canvasY };
    };

    let minX = Infinity, maxX = -Infinity;
    let minY = Infinity, maxY = -Infinity;

    console.log("Total docs in matrix payload:", data ? data.length : 0);

    if (data && data.length > 0) {
      // Find global min/max boundaries across all known coordinates
      data.forEach(d => {
        const vx = d.embedding && d.embedding[0] !== undefined ? d.embedding[0] : 0;
        const vy = d.embedding && d.embedding[1] !== undefined ? d.embedding[1] : 0;
        if (vx < minX) minX = vx;
        if (vx > maxX) maxX = vx;
        if (vy < minY) minY = vy;
        if (vy > maxY) maxY = vy;
      });
      
      if (queryState?.queryEmbedding) {
         const qx = queryState.queryEmbedding[0] || 0;
         const qy = queryState.queryEmbedding[1] || 0;
         if (qx < minX) minX = qx;
         if (qx > maxX) maxX = qx;
         if (qy < minY) minY = qy;
         if (qy > maxY) maxY = qy;
      }
      
      const bounds = { minX, maxX, minY, maxY };

      console.log(`Bounds Debug | X: [${minX}, ${maxX}] | Y: [${minY}, ${maxY}]`);

      // Initialize map building array natively instead of chaining map filters
      const parsedPoints = [];
      data.forEach((doc, idx) => {
        const rawX = doc.embedding && doc.embedding[0] !== undefined ? doc.embedding[0] : 0;
        const rawY = doc.embedding && doc.embedding[1] !== undefined ? doc.embedding[1] : 0;
        
        const coords = projectToScreen(rawX, rawY, bounds, canvas.width, canvas.height);
        
        if (coords !== null) {
          parsedPoints.push({
            id: doc.id,
            title: doc.title,
            x: coords.x,
            y: coords.y,
            color: COLORS[idx % COLORS.length],
            radius: 6,
            vx: (Math.random() - 0.5) * 0.4,
            vy: (Math.random() - 0.5) * 0.4,
            glow: Math.random() * 20 + 10,
            type: 'doc',
            debugIdx: idx
          });
        }
      });
      pointsRef.current = parsedPoints;
      console.log(`Successfully mapped ${parsedPoints.length} valid graphical points`);
    } else {
      pointsRef.current = [];
    }

    if (queryState && queryState.queryEmbedding) {
      const qx = queryState.queryEmbedding[0] || 0;
      const qy = queryState.queryEmbedding[1] || 0;
      const coords = projectToScreen(qx, qy, {minX, maxX, minY, maxY}, canvas.width, canvas.height);
      
      if (coords !== null) {
        queryNodeRef.current = {
          id: 'query-live',
          title: 'Active Query Center',
          x: coords.x,
          y: coords.y,
          color: '#ffffff',
          radius: 12,
          vx: (Math.random() - 0.5) * 0.2,
          vy: (Math.random() - 0.5) * 0.2,
          glow: 40,
          type: 'query'
        };
      }
    } else {
      queryNodeRef.current = null;
    }

    const draw = () => {
      if (canvas.width !== canvas.parentElement.clientWidth || canvas.height !== canvas.parentElement.clientHeight) {
         resizeCanvas();
      }

      ctx.fillStyle = 'rgba(5, 7, 15, 0.4)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      let hovered = null;
      let allPoints = [...pointsRef.current];
      if (queryNodeRef.current) allPoints.push(queryNodeRef.current); 

      // 1. Point physics dynamics 
      allPoints.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;

        // Bouncy rigid adherence
        if (p.x < PADDING || p.x > canvas.width - PADDING) {
            p.vx *= -1; 
            p.x = Math.max(PADDING, Math.min(canvas.width - PADDING, p.x)); 
        }
        if (p.y < PADDING || p.y > canvas.height - PADDING) {
            p.vy *= -1;
            p.y = Math.max(PADDING, Math.min(canvas.height - PADDING, p.y));
        }

        const dx = mousePos.x - p.x;
        const dy = mousePos.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < p.radius + 15) hovered = p;
      });

      // 2. Draw Vector Connections / Webs
      if (queryState && queryState.topK && queryNodeRef.current) {
        const activeTopIds = queryState.topK.map(k => k.id);
        const qP = queryNodeRef.current;
        
        pointsRef.current.forEach(p => {
          if (activeTopIds.includes(p.id)) {
            const docScoreRef = queryState.topK.find(k => k.id === p.id);
            const score = docScoreRef ? docScoreRef.score : 0.5;

            const normalizedThickness = Math.max(1, score * 4); 

            ctx.beginPath();
            ctx.moveTo(qP.x, qP.y);
            ctx.lineTo(p.x, p.y);
            ctx.strokeStyle = `rgba(100, 255, 150, ${score})`;
            ctx.lineWidth = normalizedThickness;
            ctx.stroke();

            p.color = '#00ff88';
            p.glow = 25;
          } else {
            p.color = '#374151';
            p.glow = 0;
          }
        });
      } else {
        pointsRef.current.forEach(p => {
          pointsRef.current.forEach(p2 => {
            if (p === p2) return;
            const d2x = p.x - p2.x;
            const d2y = p.y - p2.y;
            const dist2 = Math.sqrt(d2x * d2x + d2y * d2y);
            if (dist2 < 120) {
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(p2.x, p2.y);
              ctx.strokeStyle = `rgba(100, 150, 255, ${0.1 - (dist2 / 1200)})`;
              ctx.lineWidth = 1;
              ctx.stroke();
            }
          });
        });
      }

      ctx.strokeStyle = 'rgba(255,255,255,0.02)';
      ctx.lineWidth = 1;
      ctx.strokeRect(PADDING, PADDING, canvas.width - PADDING*2, canvas.height - PADDING*2);

      // 3. Draw fallback red dot if requested underneath cleanly & main graphic bodies
      allPoints.forEach((p, index) => {
        // Red fallback Debug shadow
        ctx.fillStyle = "rgba(255, 0, 0, 0.4)";
        ctx.fillRect(p.x - 2, p.y - 2, 4, 4);

        ctx.shadowBlur = p.glow;
        ctx.shadowColor = p.color;
        const isHovered = hovered === p;
        
        if (p.type === 'query') {
          const spikes = 5;
          const outerRadius = p.radius + (isHovered ? 4 : 0);
          const innerRadius = outerRadius / 2;
          let rot = Math.PI / 2 * 3;
          let x = p.x, y = p.y;
          const step = Math.PI / spikes;

          ctx.beginPath();
          ctx.moveTo(p.x, p.y - outerRadius);
          for (let i = 0; i < spikes; i++) {
            x = p.x + Math.cos(rot) * outerRadius;
            y = p.y + Math.sin(rot) * outerRadius;
            ctx.lineTo(x, y);
            rot += step;

            x = p.x + Math.cos(rot) * innerRadius;
            y = p.y + Math.sin(rot) * innerRadius;
            ctx.lineTo(x, y);
            rot += step;
          }
          ctx.lineTo(p.x, p.y - outerRadius);
          ctx.closePath();
          ctx.lineWidth = 2;
          ctx.strokeStyle = p.color;
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.fill();

          ctx.shadowBlur = 0;
          ctx.font = '14px Inter, sans-serif';
          ctx.fillStyle = '#ffffff';
          ctx.fillText('⭐ Target Match Area', p.x + 18, p.y - 18);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius + (isHovered ? 4 : 0), 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.fill();

          if (queryState?.topK?.find(k => k.id === p.id)) {
            const scoreObj = queryState.topK.find(k => k.id === p.id);
            ctx.font = '11px sans-serif';
            ctx.fillStyle = '#00ff88';
            ctx.shadowBlur = 0;
            ctx.fillText(`${p.title.length > 25 ? p.title.substring(0, 25) + '...' : p.title} (${(scoreObj.score * 100).toFixed(1)}%)`, p.x + 10, p.y + 5);
          }
        }
      });

      ctx.shadowBlur = 0;
      setHoveredNode(hovered);
      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, [data, queryState, mousePos]);

  const handleMouseMove = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
  };

  const handleMouseLeave = () => {
    setMousePos({ x: -1000, y: -1000 });
  };

  return (
    <div className="relative w-full h-full bg-slate-950 overflow-hidden border-0 p-0 m-0">
      <canvas
        ref={canvasRef}
        className="block w-full h-full cursor-crosshair"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      />
      {hoveredNode && hoveredNode.type === 'doc' && (
        <div 
          className="absolute pointer-events-none bg-gray-900/95 text-white px-3 py-2 border border-gray-700 shadow-xl"
          style={{
            left: mousePos.x + 15,
            top: mousePos.y + 15,
            transform: 'translate(0, 0)',
            borderRadius: '6px',
            zIndex: 10
          }}
        >
          <p className="font-semibold text-sm truncate max-w-xs">{hoveredNode.title}</p>
          {queryState?.topK?.find(k => k.id === hoveredNode.id) ? (
             <span className="text-xs text-green-400 font-mono mt-1 block">
               Semantic Score: {(queryState.topK.find(k => k.id === hoveredNode.id).score * 100).toFixed(2)}%
             </span>
          ) : (
             <span className="text-xs text-gray-400 mt-1 block">Floating Semantic Node</span>
          )}
        </div>
      )}
    </div>
  );
};

export default VectorCanvas;
