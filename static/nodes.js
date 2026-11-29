// Copyright (C) 2026 Hardy (todo1971) <hb@308-arms.de>
// SPDX-License-Identifier: GPL-3.0-only
(() => {
  'use strict';
  const selected = new URL(location.href).searchParams.get('node') || 'local';
  const local = selected === 'local';
  const originalFetch = window.fetch.bind(window);
  const valid = /^[a-z][a-z0-9-]{0,31}$/.test(selected);
  const prefix = `/api/nodes/${valid ? selected : 'invalid'}/`;
  function nodeURL(value) {
    if (typeof value === 'string' && value.startsWith('/api/') &&
        !value.startsWith('/api/admin/') && !value.startsWith('/api/nodes')) {
      return local ? value : prefix + value.slice(5);
    }
    return value;
  }
  let waitingRequests = 0;
  function retryNotice() {
    const notice = document.getElementById('requestStatus');
    if (notice) notice.hidden = waitingRequests === 0;
  }
  function waitForRetry(seconds, signal) {
    return new Promise((resolve, reject) => {
      const abort = () => {
        clearTimeout(timer);
        signal?.removeEventListener('abort', abort);
        reject(signal.reason || new DOMException('Aborted', 'AbortError'));
      };
      const timer = setTimeout(() => {
        signal?.removeEventListener('abort', abort);
        resolve();
      }, seconds * 1000);
      if (signal?.aborted) abort();
      else signal?.addEventListener('abort', abort, {once:true});
    });
  }
  window.fetch = async (input, options) => {
    const url = nodeURL(input);
    const response = await originalFetch(url, options);
    const publicRead = typeof input === 'string' && input.startsWith('/api/') &&
      !input.startsWith('/api/admin/') && (options?.method || 'GET').toUpperCase() === 'GET';
    if (!publicRead || response.status !== 429) return response;
    const header = Number(response.headers.get('Retry-After') || 60);
    const seconds = Number.isFinite(header) ? Math.min(60, Math.max(1, header)) : 60;
    waitingRequests++;
    retryNotice();
    try {
      await response.body?.cancel();
      await waitForRetry(seconds, options?.signal);
      return await originalFetch(url, options);
    } finally {
      waitingRequests--;
      retryNotice();
    }
  };
  if (window.EventSource) {
    const OriginalEventSource = window.EventSource;
    window.EventSource = class extends OriginalEventSource {
      constructor(url, options) { super(nodeURL(url), options); }
    };
  }
  document.addEventListener('DOMContentLoaded', async () => {
    const label = document.getElementById('nodePicker');
    const select = document.getElementById('nodeSelect');
    const admin = document.getElementById('adminLink');
    if (!local) {
      admin.hidden = true;
      label.hidden = false;
      select.append(new Option(selected, selected, true, true));
    }
    try {
      const response = await originalFetch('/api/nodes', {cache: 'no-store'});
      if (!response.ok) throw new Error('Node list unavailable');
      const data = await response.json();
      if (!Array.isArray(data.nodes) || !data.nodes.length) throw new Error('Empty node list');
      select.replaceChildren();
      for (const node of data.nodes) select.append(new Option(node.name, node.id));
      if (!data.nodes.some(node => node.id === selected)) {
        select.append(new Option(selected, selected));
      }
      select.value = selected;
      label.hidden = local && data.nodes.length === 1;
      document.title = `${select.selectedOptions[0].textContent} · Bitcoin Node`;
    } catch {
      if (!local) select.value = selected;
    }
    select.addEventListener('change', () => {
      const target = new URL(location.href);
      if (select.value === 'local') target.searchParams.delete('node');
      else target.searchParams.set('node', select.value);
      location.assign(target.href);
    });
  });
})();
