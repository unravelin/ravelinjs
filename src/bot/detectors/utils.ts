// Since the readUnmaskedRenderer function is called multiple times in different
// detectors, cache the result for re-use.
const rendererCache = new WeakMap<object, string | null>();

/**
 * The unmasked WebGL renderer string, or `null` when WebGL or the debug
 * extension is unavailable or reading it throws. Computed at most once per
 * environment; later calls return the cached value. Only called once the
 * cheaper clauses already hold.
 */
export function readUnmaskedRenderer(env: detection.Environment): string | null {
  if (rendererCache.has(env)) {
    return rendererCache.get(env) as string | null;
  }

  const renderer = readUnmaskedRendererUncached(env);
  rendererCache.set(env, renderer);
  return renderer;
}

function readUnmaskedRendererUncached(env: detection.Environment): string | null {
  const doc = env.document;
  if (typeof doc?.createElement !== 'function') {
    return null;
  }

  let gl: WebGLRenderingContext | null;
  try {
    const canvas = doc.createElement('canvas');
    gl = (canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl')) as WebGLRenderingContext | null;
  } catch {
    return null;
  }

  if (!gl) {
    return null;
  }

  try {
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    if (!debugInfo) {
      return null;
    }

    return String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || '');
  } catch {
    return null;
  }
}
