import React, { useEffect, useRef } from 'react';

const COLORS = ['#ff002b', '#ff4d6d', '#ff8fa3', '#c9184a', '#ffffff', '#800010'];
const PARTICLE_COUNT = 4500; // Số lượng hạt cực lớn để tạo độ dày đặc tuyệt đẹp

const App = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let width, height;
    let particles = [];

    // Tạo sẵn các mẫu hạt phát sáng để không gây lag
    const createParticleSprites = () => {
      return COLORS.map(color => {
        const sprite = document.createElement('canvas');
        sprite.width = 20;
        sprite.height = 20;
        const sCtx = sprite.getContext('2d');
        const gradient = sCtx.createRadialGradient(10, 10, 0, 10, 10, 10);
        gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
        gradient.addColorStop(0.3, color);
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
        sCtx.fillStyle = gradient;
        sCtx.fillRect(0, 0, 20, 20);
        return sprite;
      });
    };

    const sprites = createParticleSprites();

    const resize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const getHeartPoint = (t) => {
      const x = 16 * Math.pow(Math.sin(t), 3);
      const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      // Tự động điều chỉnh kích thước trái tim theo màn hình
      const scale = Math.min(width, height) / 45;
      return { x: x * scale, y: y * scale };
    };

    class Particle {
      constructor() {
        this.init();
      }

      init() {
        this.t = Math.random() * Math.PI * 2;
        const point = getHeartPoint(this.t);
        this.targetX = point.x;
        this.targetY = point.y;

        // Bắt đầu từ vị trí ngẫu nhiên
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.vx = 0;
        this.vy = 0;
        this.friction = Math.random() * 0.04 + 0.93;
        this.sprite = sprites[Math.floor(Math.random() * sprites.length)];
        this.size = Math.random() * 12 + 4;
        this.alpha = Math.random();
        this.phase = Math.random() * Math.PI * 2;
      }

      update(time) {
        // Nhịp đập trái tim chậm rãi
        const pulse = Math.sin(time * 0.0015) * 0.1 + 1;
        const tx = this.targetX * pulse + width / 2;
        const ty = this.targetY * pulse + height / 2;

        // Lực hút về hình dáng trái tim
        this.vx += (tx - this.x) * 0.025;
        this.vy += (ty - this.y) * 0.025;
        this.vx *= this.friction;
        this.vy *= this.friction;

        this.x += this.vx;
        this.y += this.vy;

        // Hiệu ứng nhấp nháy
        this.alpha = 0.4 + Math.abs(Math.sin(time * 0.001 + this.phase)) * 0.6;
      }

      draw() {
        ctx.globalAlpha = this.alpha;
        ctx.drawImage(this.sprite, this.x - this.size / 2, this.y - this.size / 2, this.size, this.size);
      }
    }

    const init = () => {
      resize();
      particles = [];
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        particles.push(new Particle());
      }
    };

    const render = (time) => {
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = 'black';
      ctx.fillRect(0, 0, width, height);

      // Chế độ 'lighter' làm các hạt chồng lên nhau tạo độ sáng rực rỡ (Glow effect)
      ctx.globalCompositeOperation = 'lighter';
      particles.forEach(p => {
        p.update(time);
        p.draw();
      });

      animationFrameId = requestAnimationFrame(render);
    };

    init();
    render(0);

    window.addEventListener('resize', init);
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', init);
    };
  }, []);

  return (
    <div style={{ margin: 0, padding: 0, backgroundColor: 'black', width: '100vw', height: '100vh', overflow: 'hidden' }}>
      <canvas ref={canvasRef} style={{ display: 'block' }} />

      <style>{`
        body { margin: 0; background: black; overflow: hidden; }
        canvas { touch-action: none; }
      `}</style>

      <div style={{
        position: 'absolute',
        bottom: '30px',
        width: '100%',
        textAlign: 'center',
        color: 'rgba(255, 255, 255, 0.1)',
        fontSize: '9px',
        letterSpacing: '10px',
        textTransform: 'uppercase',
        fontFamily: 'sans-serif',
        pointerEvents: 'none'
      }}>
        Red Ruby Constellation
      </div>
    </div>
  );
};

export default App;