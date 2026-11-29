/* ============================================================================
   WEBGL ARCHITECTURAL FILMMAKER ENGINE
   - Contrast-Adaptive Sharpening (CAS) in GLSL for crisp architectural edges
   - Organic Steadicam breathing & smooth dolly-in
   - Pro-Mist 1/4 halation on 3rd-floor 2700K light snap
   - Crystal-sharp physical vertical rising filmstrip (ZERO motion blur)
============================================================================ */

const VERTEX_SHADER = `
  attribute vec2 aPos;
  varying vec2 vUv;
  void main() {
    vUv = aPos * 0.5 + 0.5;
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;

  varying vec2 vUv;

  uniform sampler2D uTexA;
  uniform sampler2D uTexAAlt;
  uniform sampler2D uTexB;

  uniform vec2 uResolution;
  uniform vec2 uImgSizeA;
  uniform vec2 uImgSizeB;

  uniform float uTime;
  uniform float uLightSnap;
  uniform float uRiseT;

  uniform float uScaleA;
  uniform vec2 uFocusA;
  uniform float uPanYA;

  uniform float uScaleB;
  uniform vec2 uFocusB;
  uniform float uPanYB;

  uniform float uHalationBoost;

  vec2 computeCameraUv(vec2 frameUv, vec2 imgSize, float scale, vec2 focus, float panY, vec2 sway) {
    vec2 p = vec2(frameUv.x, 1.0 - frameUv.y);

    float viewAspect = uResolution.x / max(1.0, uResolution.y);
    float imgAspect = imgSize.x / max(1.0, imgSize.y);
    vec2 ratio = vec2(1.0);
    if (viewAspect > imgAspect) {
      ratio.y = imgAspect / viewAspect;
    } else {
      ratio.x = viewAspect / imgAspect;
    }

    vec2 halfSpan = 0.5 * ratio / max(1.0, scale);
    vec2 safeMin = min(halfSpan + vec2(0.002), vec2(0.5));
    vec2 safeMax = max(vec2(1.0) - halfSpan - vec2(0.002), vec2(0.5));
    vec2 camCenter = clamp(focus + sway + vec2(0.0, panY), safeMin, safeMax);

    vec2 scaled = (p - 0.5) * ratio / max(1.0, scale) + camCenter;
    return clamp(scaled, vec2(0.001), vec2(0.999));
  }

  // Contrast-Adaptive Sharpening (CAS-inspired) to enhance stone, wood & glass crispness
  vec3 sampleCrisp(sampler2D tex, vec2 uv, vec2 imgSize) {
    vec2 px = 1.0 / max(imgSize, vec2(1.0));
    vec3 c = texture2D(tex, uv).rgb;
    vec3 n = texture2D(tex, clamp(uv + vec2(0.0, -px.y), 0.001, 0.999)).rgb;
    vec3 s = texture2D(tex, clamp(uv + vec2(0.0,  px.y), 0.001, 0.999)).rgb;
    vec3 e = texture2D(tex, clamp(uv + vec2( px.x, 0.0), 0.001, 0.999)).rgb;
    vec3 w = texture2D(tex, clamp(uv + vec2(-px.x, 0.0), 0.001, 0.999)).rgb;

    vec3 avg = (n + s + e + w) * 0.25;
    vec3 detail = c - avg;

    // Adaptive clamp prevents ringing halos on high-contrast window edges
    vec3 mn = min(c, min(min(n, s), min(e, w)));
    vec3 mx = max(c, max(max(n, s), max(e, w)));
    vec3 sharpened = c + detail * 0.58;
    return clamp(sharpened, mn * 0.94, mx * 1.04);
  }

  vec3 applyHalation(vec3 col, sampler2D tex, vec2 uv, float strength) {
    if (strength <= 0.001) return col;
    vec3 glow = vec3(0.0);
    vec2 stepUv = vec2(0.007, 0.012);
    glow += texture2D(tex, clamp(uv + vec2( stepUv.x,  0.0), 0.001, 0.999)).rgb;
    glow += texture2D(tex, clamp(uv + vec2(-stepUv.x,  0.0), 0.001, 0.999)).rgb;
    glow += texture2D(tex, clamp(uv + vec2( 0.0,  stepUv.y), 0.001, 0.999)).rgb;
    glow += texture2D(tex, clamp(uv + vec2( 0.0, -stepUv.y), 0.001, 0.999)).rgb;
    glow *= 0.25;
    float lum = dot(glow, vec3(0.299, 0.587, 0.114));
    float hi = smoothstep(0.55, 0.95, lum);
    vec3 warmTint = vec3(1.08, 0.96, 0.82);
    return col + glow * warmTint * hi * strength;
  }

  void main() {
    vec2 sway = vec2(
      sin(uTime * 0.38) * 0.0016 + cos(uTime * 0.21) * 0.0009,
      cos(uTime * 0.31) * 0.0012 + sin(uTime * 0.17) * 0.0007
    );

    vec3 finalCol;

    if (uRiseT <= 0.0005) {
      vec2 uvA = computeCameraUv(vUv, uImgSizeA, uScaleA, uFocusA, uPanYA, sway);
      vec3 colA = sampleCrisp(uTexA, uvA, uImgSizeA);
      if (uLightSnap > 0.001) {
        vec3 colALit = sampleCrisp(uTexAAlt, uvA, uImgSizeA);
        colA = mix(colA, colALit, uLightSnap);
        colA = applyHalation(colA, uTexAAlt, uvA, uLightSnap * (0.18 + uHalationBoost * 0.4));
      }
      finalCol = colA;
    } else if (uRiseT >= 0.9995) {
      vec2 uvB = computeCameraUv(vUv, uImgSizeB, uScaleB, uFocusB, uPanYB, sway);
      finalCol = sampleCrisp(uTexB, uvB, uImgSizeB);
    } else {
      if (vUv.y >= uRiseT) {
        vec2 localUvA = vec2(vUv.x, vUv.y - uRiseT);
        vec2 uvA = computeCameraUv(localUvA, uImgSizeA, uScaleA, uFocusA, uPanYA, sway);
        vec3 colA = sampleCrisp(uTexA, uvA, uImgSizeA);
        if (uLightSnap > 0.001) {
          vec3 colALit = sampleCrisp(uTexAAlt, uvA, uImgSizeA);
          colA = mix(colA, colALit, uLightSnap);
          colA = applyHalation(colA, uTexAAlt, uvA, uLightSnap * 0.18);
        }
        float distAbove = vUv.y - uRiseT;
        float topShade = smoothstep(0.0, 0.035, distAbove);
        finalCol = colA * mix(0.68, 1.0, topShade);
      } else {
        vec2 localUvB = vec2(vUv.x, vUv.y + (1.0 - uRiseT));
        vec2 uvB = computeCameraUv(localUvB, uImgSizeB, uScaleB, uFocusB, uPanYB, sway);
        finalCol = sampleCrisp(uTexB, uvB, uImgSizeB);
      }

      float seamDist = abs(vUv.y - uRiseT);
      float seamPx = 1.5 / max(1.0, uResolution.y);
      if (seamDist < seamPx) {
        finalCol = mix(finalCol, vec3(0.84, 0.71, 0.52), 0.65);
      }
    }

    vec2 vigUv = vUv - 0.5;
    float vig = 1.0 - dot(vigUv, vigUv) * 0.3;
    finalCol *= clamp(vig, 0.78, 1.0);
    finalCol = mix(finalCol, finalCol * finalCol * (3.0 - 2.0 * finalCol), 0.11);

    gl_FragColor = vec4(clamp(finalCol, 0.0, 1.0), 1.0);
  }
`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error('WebGL shader compile error:', gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function createCinemaRenderer(canvas) {
  const gl = canvas.getContext('webgl', {
    alpha: false,
    antialias: false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: false,
  });

  if (!gl) return null;

  const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  if (!vs || !fs) return null;

  const program = gl.createProgram();
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error('WebGL program link error:', gl.getProgramInfoLog(program));
    return null;
  }

  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW,
  );

  const posLoc = gl.getAttribLocation(program, 'aPos');
  gl.enableVertexAttribArray(posLoc);
  gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

  const uniforms = {
    uTexA: gl.getUniformLocation(program, 'uTexA'),
    uTexAAlt: gl.getUniformLocation(program, 'uTexAAlt'),
    uTexB: gl.getUniformLocation(program, 'uTexB'),
    uResolution: gl.getUniformLocation(program, 'uResolution'),
    uImgSizeA: gl.getUniformLocation(program, 'uImgSizeA'),
    uImgSizeB: gl.getUniformLocation(program, 'uImgSizeB'),
    uTime: gl.getUniformLocation(program, 'uTime'),
    uLightSnap: gl.getUniformLocation(program, 'uLightSnap'),
    uRiseT: gl.getUniformLocation(program, 'uRiseT'),
    uScaleA: gl.getUniformLocation(program, 'uScaleA'),
    uFocusA: gl.getUniformLocation(program, 'uFocusA'),
    uPanYA: gl.getUniformLocation(program, 'uPanYA'),
    uScaleB: gl.getUniformLocation(program, 'uScaleB'),
    uFocusB: gl.getUniformLocation(program, 'uFocusB'),
    uPanYB: gl.getUniformLocation(program, 'uPanYB'),
    uHalationBoost: gl.getUniformLocation(program, 'uHalationBoost'),
  };

  gl.uniform1i(uniforms.uTexA, 0);
  gl.uniform1i(uniforms.uTexAAlt, 1);
  gl.uniform1i(uniforms.uTexB, 2);

  const textures = new Map();

  const uploadTexture = (key, img) => {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    textures.set(key, {
      tex,
      width: img.naturalWidth || 1024,
      height: img.naturalHeight || 576,
    });
  };

  const resize = (width, height, dpr) => {
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uniforms.uResolution, width, height);
  };

  const draw = ({
    keyA,
    keyAAlt,
    keyB,
    time = 0,
    lightSnap = 0,
    riseT = 0,
    halationBoost = 0,
    camA,
    camB,
  }) => {
    const tA = textures.get(keyA);
    if (!tA) return;
    const tAAlt = textures.get(keyAAlt || keyA) || tA;
    const tB = textures.get(keyB || keyA) || tA;

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tA.tex);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, tAAlt.tex);

    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, tB.tex);

    gl.uniform2f(uniforms.uImgSizeA, tA.width, tA.height);
    gl.uniform2f(uniforms.uImgSizeB, tB.width, tB.height);
    gl.uniform1f(uniforms.uTime, time);
    gl.uniform1f(uniforms.uLightSnap, lightSnap);
    gl.uniform1f(uniforms.uRiseT, riseT);
    gl.uniform1f(uniforms.uHalationBoost, halationBoost);

    gl.uniform1f(uniforms.uScaleA, camA.scale);
    gl.uniform2f(uniforms.uFocusA, camA.focusX, camA.focusY);
    gl.uniform1f(uniforms.uPanYA, camA.panY);

    gl.uniform1f(uniforms.uScaleB, camB.scale);
    gl.uniform2f(uniforms.uFocusB, camB.focusX, camB.focusY);
    gl.uniform1f(uniforms.uPanYB, camB.panY);

    gl.drawArrays(gl.TRIANGLES, 0, 6);
  };

  const destroy = () => {
    textures.forEach(({ tex }) => gl.deleteTexture(tex));
    textures.clear();
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
  };

  return { uploadTexture, resize, draw, destroy };
}
