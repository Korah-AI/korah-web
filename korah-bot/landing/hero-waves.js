/* Landing hero: the band of light behind the glass. One WebGL pass, no dependencies.
   hero-glass.js reads window.__heroWave to bend the same waves inside the glass. */
(function () {
  const canvas = document.getElementById('heroWaves');
  const gl = canvas && canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return;

  const VERT = 'attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }';
  const FRAG = `
    precision highp float;
    uniform vec2 resolution;
    uniform float time, xScale, yScale, distortion;
    void main() {
      vec2 p = (gl_FragCoord.xy * 2.0 - resolution) / min(resolution.x, resolution.y);
      float d = length(p) * distortion;
      float r = 0.026 / abs(p.y + sin((p.x * (1.0 + d) + time) * xScale) * yScale);
      float g = 0.026 / abs(p.y + sin((p.x + time) * xScale) * yScale);
      float b = 0.026 / abs(p.y + sin((p.x * (1.0 - d) + time) * xScale) * yScale);
      gl_FragColor = vec4(r, g, b, clamp(max(max(r, g), b), 0.0, 1.0));
    }`;

  const prog = gl.createProgram();
  [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]].forEach(([type, src]) => {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    gl.attachShader(prog, sh);
  });
  gl.bindAttribLocation(prog, 0, 'a');
  gl.linkProgram(prog);
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const uniforms = {
    resolution: { value: [1, 1] }, time: { value: 0 },
    xScale: { value: 1.3 }, yScale: { value: 0.3 }, distortion: { value: 0.07 },
  };
  const loc = {};
  Object.keys(uniforms).forEach((k) => { loc[k] = gl.getUniformLocation(prog, k); });
  window.__heroWave = { canvas, uniforms };

  function draw() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
      uniforms.resolution.value = [w, h];
    }
    Object.keys(uniforms).forEach((k) => {
      const v = uniforms[k].value;
      if (Array.isArray(v)) gl.uniform2fv(loc[k], v); else gl.uniform1f(loc[k], v);
    });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let visible = true, raf = 0, last = performance.now();
  function tick(now) {
    uniforms.time.value += Math.min(0.1, (now - last) / 1000) * 0.6;
    last = now;
    draw();
    raf = visible ? requestAnimationFrame(tick) : 0;
  }
  draw();
  if (still) { new ResizeObserver(draw).observe(canvas); return; }
  raf = requestAnimationFrame(tick);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
  }).observe(canvas);
}());
