(() => {
  'use strict';
  const base = new URL('_study-ocr/', document.currentScript.src);
  const maxBytes = 10 * 1024 * 1024;
  const error = (code, message) => Object.assign(new Error(message), { name: 'VozilhaOCRError', code });
  const unsupported = () => error('format', 'Escolha uma foto JPEG, PNG ou WebP.');
  const unreadable = () => error('decode', 'Não consegui abrir essa foto. Tente outra imagem.');
  const unavailable = () => error('unavailable', 'A leitura de fotos está indisponível aqui. Você pode digitar ou colar o texto.');
  const corrupt = () => { throw unreadable(); };
  const models = ['por'];
  const ascii = (bytes, offset, size) => String.fromCharCode(...bytes.subarray(offset, offset + size));

  // Check dimensions before handing compressed bytes to the browser decoder.
  function inspect(buffer) {
    const view = new DataView(buffer);
    const b = new Uint8Array(buffer);
    const n = b.length;
    if (n >= 24 && b[0] === 137 && ascii(b,1,3) === 'PNG' && view.getUint32(4) === 0x0d0a1a0a &&
        view.getUint32(8) === 13 && ascii(b,12,4) === 'IHDR') {
      for (let i = 8; i + 12 <= n;) {
        const size = view.getUint32(i);
        if (size > n - i - 12) corrupt();
        const tag = ascii(b,i+4,4);
        if (tag === 'acTL') throw unsupported();
        if (tag === 'IEND') break;
        i += 12 + size;
      }
      return [view.getUint32(16), view.getUint32(20), 'image/png'];
    }
    if (n >= 4 && b[0] === 255 && b[1] === 216) {
      for (let i = 2; i + 3 < n;) {
        if (b[i++] !== 255) break;
        while (b[i] === 255) i++;
        const marker = b[i++];
        if (marker === 218 || marker === 217 || i + 2 > n) break;
        const size = view.getUint16(i);
        if (size < 2 || i + size > n) corrupt();
        if ([192,193,194,195,197,198,199,201,202,203,205,206,207].includes(marker) && size >= 8) {
          return [view.getUint16(i+5), view.getUint16(i+3), 'image/jpeg'];
        }
        i += size;
      }
      corrupt();
    }
    if (n >= 20 && ascii(b,0,4) === 'RIFF' && ascii(b,8,4) === 'WEBP') {
      const end = view.getUint32(4,true) + 8;
      if (end !== n) corrupt();
      let dimensions = null;
      for (let i = 12; i + 8 <= end;) {
        const tag = ascii(b,i,4);
        const size = view.getUint32(i+4,true);
        const p = i+8;
        if (p+size > end) corrupt();
        if (tag === 'ANIM' || tag === 'ANMF') throw unsupported();
        if (tag === 'VP8X' && size === 10) {
          if (b[p] & 2) throw unsupported();
          const read24 = at => b[at] | b[at+1] << 8 | b[at+2] << 16;
          dimensions = [1+read24(p+4),1+read24(p+7)];
          checkDimensions(...dimensions);
        }
        if (tag === 'VP8L' && size >= 5 && b[p] === 47) {
          const bits = view.getUint32(p+1,true);
          const actual = [(bits & 16383)+1, ((bits >>> 14) & 16383)+1];
          checkDimensions(...actual);
          dimensions ||= actual;
        }
        if (tag === 'VP8 ' && size >= 10 && b[p+3] === 157 && b[p+4] === 1 && b[p+5] === 42) {
          const actual = [view.getUint16(p+6,true)&16383,view.getUint16(p+8,true)&16383];
          checkDimensions(...actual);
          dimensions ||= actual;
        }
        i = p + size + (size & 1);
      }
      if (dimensions) return [...dimensions,'image/webp'];
      corrupt();
    }
    throw unsupported();
  }

  function checkDimensions(w, h) {
    if (!w || !h) throw unreadable();
    if (w > 8192 || h > 8192 || w * h > 20_000_000) {
      throw error('dimensions', 'A foto é grande demais. Use até 20 megapixels e 8.192 pixels por lado.');
    }
  }

  function decode(blob) {
    const url = URL.createObjectURL(blob);
    return new Promise((resolve,reject) => {
      const img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = () => { URL.revokeObjectURL(url); reject(unreadable()); };
      img.src = url;
    });
  }

  async function readImage(file, check = () => {}) {
    if (!(file instanceof Blob)) throw unsupported();
    if (!file.size || file.size > maxBytes) throw error('size', 'Escolha uma foto de até 10 MB.');
    const bytes = await file.arrayBuffer();
    check();
    const [w,h,type] = inspect(bytes);
    checkDimensions(w,h);
    return new Blob([bytes],{type});
  }

  async function pixels(file, check) {
    const blob = await readImage(file, check);
    let img;
    try {
      img = typeof createImageBitmap === 'function' ? await createImageBitmap(blob) : await decode(blob);
    } catch {
      check();
      img = await decode(blob);
    }
    const canvas = document.createElement('canvas');
    try {
      check();
      const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
      checkDimensions(iw,ih);
      const scale = Math.min(1, 2560/Math.max(iw,ih));
      canvas.width = Math.max(1,Math.round(iw*scale));
      canvas.height = Math.max(1,Math.round(ih*scale));
      const context = canvas.getContext('2d',{alpha:false});
      context.fillStyle = '#fff';
      context.fillRect(0,0,canvas.width,canvas.height);
      context.drawImage(img,0,0,canvas.width,canvas.height);
      const rendered = await new Promise(resolve => canvas.toBlob(resolve,'image/png'));
      if (!rendered) throw unreadable();
      return new Uint8Array(await rendered.arrayBuffer());
    } finally {
      img.close?.();
      canvas.width = canvas.height = 0;
    }
  }

  // Use the pinned engine's worker protocol directly so we can terminate even
  // if initialization hangs. Only the local worker ever receives image bytes.
  function start(worker, onProgress, state) {
    let task = null, id = 0;
    worker.onerror = () => task?.reject(state.ready
      ? error('recognition','Não foi possível ler essa foto. Tente novamente com uma imagem mais nítida.')
      : unavailable());
    worker.onmessage = ({data}) => {
      if (!task || data.jobId !== task.jobId) return;
      if (data.status === 'progress') {
        const p = data.data?.progress;
        if (Number.isFinite(p)) onProgress?.(state.ready ? .55 + .44 * Math.max(0,Math.min(1,p)) : .15);
      }
      if (data.status === 'resolve') task.resolve(data.data);
      if (data.status === 'reject') task.reject(state.ready
        ? error('recognition','Não foi possível ler essa foto. Tente novamente com uma imagem mais nítida.')
        : unavailable());
    };
    return (action,payload) => new Promise((resolve,reject) => {
      const jobId = 'ocr-' + (++id);
      task = {jobId,resolve,reject};
      worker.postMessage({workerId:'vozilha-ocr',jobId,action,payload});
    });
  }

  async function recognize(file,{signal,onProgress}={}) {
    const abort = () => new DOMException('Leitura cancelada.','AbortError');
    const timeout = () => error('timeout','A leitura demorou demais. Tente recortar a região com o texto.');
    const check = () => { if (signal?.aborted) throw abort(); if (expired) throw timeout(); };
    let worker, timer, stop, expired = false;
    let last = -1;
    const update = p => { if (!signal?.aborted && !expired && p > last) { last = p; onProgress?.(p); } };
    check();
    if (!globalThis.Worker || !globalThis.WebAssembly) throw unavailable();
    const interrupted = new Promise((_,reject) => {
      stop = () => reject(abort());
      signal?.addEventListener('abort',stop,{once:true});
      timer = setTimeout(() => { expired = true; reject(timeout()); },45_000);
    });
    try {
      return await Promise.race([interrupted,(async () => {
        update(.03);
        const image = await pixels(file,check);
        check();
        update(.10);
        check();
        try { worker = new Worker(new URL('worker.min.js',base)); }
        catch { throw unavailable(); }
        const state = {ready:false};
        const run = start(worker,update,state);
        await run('load',{options:{corePath:new URL('tesseract-core-lstm.wasm.js',base).href,lstmOnly:true}});
        check();
        await run('loadLanguage',{langs:models,options:{langPath:base.href,cacheMethod:'none',gzip:true,lstmOnly:true}});
        check();
        await run('initialize',{langs:models,oem:1,config:{}});
        check();
        state.ready = true;
        update(.55);
        const raw = await run('recognize',{image,options:{},output:{text:true}});
        check();
        update(1);
        return String(raw.text || '').trim().slice(0,20_000);
      })()]);
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener('abort',stop);
      worker?.terminate();
    }
  }

  window.VozilhaOCR = Object.freeze({recognize, validate: async file => { await readImage(file); }});
})();
