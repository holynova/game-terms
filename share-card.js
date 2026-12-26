(() => {
  const CANONICAL = 'https://game-terms.xiaosang.cc/';
  const dialog = document.getElementById('shareDialog');
  const canvas = document.getElementById('shareCanvas');
  const statusEl = document.getElementById('shareStatus');
  const titleEl = document.getElementById('shareTitle');
  const downloadBtn = document.getElementById('shareDownload');
  const nativeBtn = document.getElementById('shareNative');
  const copyBtn = document.getElementById('shareCopy');
  const closeBtn = document.getElementById('shareClose');
  let active = null;

  const track = (name, data) => {
    try {
      if (window.umami?.track) window.umami.track(name, data);
    } catch {}
  };

  function wrapLines(ctx, text, maxWidth, maxLines) {
    const clean = String(text || '').replace(/\s+/g, ' ').trim();
    if (!clean) return [];
    const tokens =
      typeof Intl !== 'undefined' && Intl.Segmenter
        ? [...new Intl.Segmenter('zh-CN', { granularity: 'word' }).segment(clean)].map(s => s.segment)
        : [...clean];
    const lines = [];
    let cur = '';
    const noStart = /^[，。！？；：、,.!?;:)\]）】」》]/;
    for (let i = 0; i < tokens.length; i++) {
      const tok = tokens[i];
      const next = cur + tok;
      if (ctx.measureText(next).width <= maxWidth || !cur) {
        cur = next;
      } else if (noStart.test(tok) && ctx.measureText(next).width <= maxWidth + 24) {
        cur = next;
      } else {
        lines.push(cur.trimEnd());
        cur = tok.trimStart();
        if (lines.length === maxLines - 1) {
          let rest = cur + tokens.slice(i + 1).join('');
          if (ctx.measureText(rest).width > maxWidth) {
            while (rest.length > 1 && ctx.measureText(rest + '…').width > maxWidth) rest = rest.slice(0, -1);
            lines.push(rest.trimEnd() + '…');
          } else if (rest.trim()) {
            lines.push(rest.trim());
          }
          return lines;
        }
      }
    }
    if (cur.trim()) lines.push(cur.trim());
    return lines.slice(0, maxLines);
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.closePath();
  }

  // Fallback selection must be inside the modal. The rest of the page is inert.
  function selectLink(payload) {
    const field = dialog.querySelector('input') || document.createElement('input');
    field.readOnly = true;
    field.setAttribute('aria-label', payload.en ? 'Term link' : '词条链接');
    field.value = payload.url;
    if (!field.isConnected) statusEl.after(field);
    field.focus();
    field.select();
    return field;
  }

  async function renderCard(payload) {
    const en = payload.en;
    const pending = en ? 'Rendering…' : '正在生成…';
    statusEl.textContent = pending;
    downloadBtn.disabled = true;
    nativeBtn.hidden = true;
    try { if (document.fonts?.ready) await document.fonts.ready; } catch {}

    if (!dialog.open || payload !== active) return;
    const W = 1080;
    const PAD = 56;
    const CARD_X = PAD;
    const CARD_W = W - PAD * 2;
    const INNER_X = CARD_X + 48;
    const INNER_W = CARD_W - 96;
    const ctx = canvas.getContext('2d');
    const sans = '"PingFang SC", "Microsoft Yahei", system-ui, sans-serif';
    const mono = '"SFMono-Regular", Consolas, ui-monospace, monospace';

    ctx.font = `800 54px ${sans}`;
    const titleLines = wrapLines(ctx, payload.title, INNER_W, 2);
    ctx.font = `400 29px ${sans}`;
    const defLines = wrapLines(ctx, payload.definition, INNER_W, 4);

    const src = payload.sourceCanvas;
    const aspect = src.height / (src.width || 1);
    const previewH = Math.min(360, Math.max(220, Math.round(INNER_W * aspect)));
    const qrSize = 168;

    let h = 56 + 48;
    h += 54 + 34; // badge + header
    h += titleLines.length * 68 + 44; // title + alt
    h += previewH + 40; // live pixel canvas
    h += 76 + 32; // parameter chips
    h += defLines.length * 44 + 32; // def
    h += 2 + 36; // divider
    h += qrSize + 48; // qr footer
    h += 56;

    canvas.width = W;
    canvas.height = h;

    ctx.fillStyle = '#eeecdf';
    ctx.fillRect(0, 0, W, h);

    ctx.fillStyle = '#20211d';
    roundRect(ctx, CARD_X + 4, 62, CARD_W, h - 112, 20);
    ctx.fill();

    ctx.fillStyle = '#faf8ef';
    roundRect(ctx, CARD_X, 56, CARD_W, h - 112, 20);
    ctx.fill();
    ctx.strokeStyle = '#24251f';
    ctx.lineWidth = 4;
    ctx.stroke();

    let y = 104;

    // Header badge
    ctx.fillStyle = '#c93c1c';
    roundRect(ctx, INNER_X, y, 128, 40, 6);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = `700 22px ${mono}`;
    ctx.fillText(payload.numberLabel, INNER_X + 16, y + 28);

    ctx.fillStyle = '#716e62';
    ctx.font = `700 22px ${sans}`;
    ctx.fillText(payload.category, INNER_X + 148, y + 28);

    ctx.fillStyle = '#24251f';
    ctx.font = `800 24px ${sans}`;
    const brand = en ? 'Game Feel' : '游戏手感图鉴';
    ctx.fillText(brand, INNER_X + INNER_W - ctx.measureText(brand).width, y + 28);

    y += 102;

    ctx.fillStyle = '#22231e';
    ctx.font = `800 54px ${sans}`;
    for (const line of titleLines) {
      ctx.fillText(line, INNER_X, y);
      y += 68;
    }
    ctx.fillStyle = '#716e62';
    ctx.font = `600 24px ${mono}`;
    ctx.fillText(payload.altTitle, INNER_X, y - 16);
    y += 24;

    // Live pixelated demo frame
    ctx.save();
    roundRect(ctx, INNER_X, y, INNER_W, previewH, 12);
    ctx.clip();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(src, INNER_X, y, INNER_W, previewH);
    ctx.restore();
    ctx.strokeStyle = '#24251f';
    ctx.lineWidth = 3;
    roundRect(ctx, INNER_X, y, INNER_W, previewH, 12);
    ctx.stroke();

    y += previewH + 26;

    // Parameter row
    ctx.fillStyle = '#ffeadb';
    roundRect(ctx, INNER_X, y, INNER_W, 64, 10);
    ctx.fill();
    ctx.strokeStyle = '#d7d3c5';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#24251f';
    ctx.font = `700 23px ${sans}`;
    ctx.fillText(payload.paramLabel, INNER_X + 22, y + 41);

    ctx.fillStyle = '#c93c1c';
    ctx.font = `700 26px ${mono}`;
    ctx.fillText(payload.paramValue, INNER_X + INNER_W - ctx.measureText(payload.paramValue).width - 22, y + 42);

    y += 104;

    ctx.fillStyle = '#22231e';
    ctx.font = `400 29px ${sans}`;
    for (const line of defLines) {
      ctx.fillText(line, INNER_X, y);
      y += 44;
    }

    y += 16;
    ctx.strokeStyle = '#d7d3c5';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(INNER_X, y);
    ctx.lineTo(INNER_X + INNER_W, y);
    ctx.stroke();
    y += 34;

    const qrX = INNER_X + INNER_W - qrSize;
    if (window.QRCode?.toCanvas) {
      const qrCanvas = document.createElement('canvas');
      await window.QRCode.toCanvas(qrCanvas, payload.qrUrl, {
        width: qrSize,
        margin: 2,
        color: { dark: '#22231e', light: '#ffffff' },
      });
      ctx.save();
      roundRect(ctx, qrX, y, qrSize, qrSize, 10);
      ctx.clip();
      ctx.drawImage(qrCanvas, qrX, y, qrSize, qrSize);
      ctx.restore();
      ctx.strokeStyle = '#d7d3c5';
      ctx.lineWidth = 2;
      roundRect(ctx, qrX, y, qrSize, qrSize, 10);
      ctx.stroke();
    }

    ctx.fillStyle = '#22231e';
    ctx.font = `700 28px ${sans}`;
    ctx.fillText(en ? 'Scan to tune parameters' : '扫码实时调节手感参数', INNER_X, y + 60);

    ctx.fillStyle = '#716e62';
    ctx.font = `400 22px ${sans}`;
    ctx.fillText(
      en ? 'Play, tune and replay · Offline' : '边玩边调游戏手感 · 离线可用',
      INNER_X,
      y + 100
    );

    ctx.fillStyle = '#c93c1c';
    ctx.font = `600 20px ${mono}`;
    const maxUrlW = qrX - INNER_X - 24;
    let shortUrl = payload.url;
    if (ctx.measureText(shortUrl).width > maxUrlW) {
      while (shortUrl.length > 12 && ctx.measureText(shortUrl + '…').width > maxUrlW) {
        shortUrl = shortUrl.slice(0, -1);
      }
      shortUrl += '…';
    }
    ctx.fillText(shortUrl, INNER_X, y + 142);

    try {
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
      if (!dialog.open || payload !== active) return;
      if (blob && navigator.share && navigator.canShare) {
        const test = new File([blob], payload.fileName, { type: 'image/png' });
        if (navigator.canShare({ files: [test] })) nativeBtn.hidden = false;
      }
    } catch {}

    downloadBtn.disabled = false;
    if (statusEl.textContent === pending) statusEl.textContent = '';
  }

  downloadBtn.onclick = async () => {
    if (!active) return;
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    if (!blob) {
      statusEl.textContent = active.en ? 'Export failed.' : '导出失败，请重试。';
      return;
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = active.fileName;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    statusEl.textContent = active.en ? 'PNG downloaded.' : '已下载 PNG 分享卡。';
    track('share_card_download', { scope: 'result', result_id: active.id, format: 'png' });
  };

  nativeBtn.onclick = async () => {
    if (!active) return;
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    if (!blob) return;
    const file = new File([blob], active.fileName, { type: 'image/png' });
    try {
      await navigator.share({ title: active.title, text: active.definition, url: active.url, files: [file] });
      track('share_card_native', { scope: 'result', result_id: active.id });
    } catch (err) {
      if (err?.name !== 'AbortError') {
        statusEl.textContent = active.en ? 'Native share unavailable; download PNG instead.' : '当前浏览器不支持图片分享，请下载 PNG。';
      }
    }
  };

  copyBtn.onclick = async () => {
    const payload = active;
    if (!payload) return;
    try {
      await navigator.clipboard.writeText(payload.url);
    } catch {
      if (!dialog.open || payload !== active) return;
      const field = selectLink(payload);
      let copied = false;
      try { copied = document.execCommand('copy'); } catch {}
      if (!copied) {
        statusEl.textContent = payload.en ? 'Copy the selected link manually.' : '请手动复制下方已选中的链接。';
        field.scrollIntoView({ block: 'nearest' });
        return;
      }
    }
    if (!dialog.open || payload !== active) return;
    dialog.querySelector('input')?.remove();
    copyBtn.focus();
    statusEl.textContent = payload.en ? 'Link copied.' : '已复制词条链接。';
    track('share_link_copy', { scope: 'result', result_id: payload.id });
  };

  closeBtn.onclick = () => dialog.close();
  dialog.onclick = e => { if (e.target === dialog) dialog.close(); };

  window.GameShare = {
    async open(payload) {
      const url = `${CANONICAL}#${encodeURIComponent(payload.id)}`;
      const qrUrl = `${CANONICAL}?utm_source=share_card&utm_medium=qr#${encodeURIComponent(payload.id)}`;
      active = { ...payload, url, qrUrl, fileName: `game-terms-${payload.id}.png` };
      dialog.querySelector('input')?.remove();
      titleEl.textContent = payload.en ? 'Share Term Card' : '分享词条卡片';
      downloadBtn.textContent = payload.en ? 'Download PNG' : '下载 PNG';
      nativeBtn.textContent = payload.en ? 'System Share' : '系统分享';
      copyBtn.textContent = payload.en ? 'Copy Link' : '复制链接';
      closeBtn.setAttribute('aria-label', payload.en ? 'Close' : '关闭');
      if (!dialog.open) dialog.showModal();
      track('share_card_open', { scope: 'result', result_id: payload.id });
      const current = active;
      try {
        await renderCard(current);
      } catch {
        if (!dialog.open || current !== active) return;
        statusEl.textContent = payload.en ? 'Preview unavailable. Copy the link below.' : '预览生成失败，请复制下方的链接。';
        selectLink(current);
        downloadBtn.disabled = true;
      }
    },
  };
})();
