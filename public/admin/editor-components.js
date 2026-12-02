
function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[char]);
}

function decodeHTML(value) {
  const element = document.createElement('textarea');
  element.innerHTML = value ?? '';
  return element.value;
}

function createImageFigure(data) {
  const figure = document.createElement('figure');
  const img = document.createElement('img');

  const align = ['left', 'center', 'right'].includes(data.align)
    ? data.align
    : 'center';

  const width = ['50', '75', '100'].includes(String(data.width))
    ? String(data.width)
    : '100';

  figure.className = `article-image article-image--${align}`;
  figure.dataset.width = width;

  // Preview styles are inline because the CMS preview is isolated from admin.css.
  figure.style.cssText = 'box-sizing:border-box;display:block;max-width:100%;margin:18px 0;padding:12px;border:1px solid #d5deea;border-radius:10px;background:#f8fafc;';
  figure.style.width = width + '%';
  figure.style.marginLeft = align === 'right' ? 'auto' : '0';
  figure.style.marginRight = align === 'left' ? 'auto' : '0';

  img.src = data.src || '';
  img.alt = data.alt || '';
  img.style.cssText = 'display:block;width:100%;max-width:100%;height:auto;border-radius:6px;';

  figure.appendChild(img);

  if (data.caption) {
    const caption = document.createElement('figcaption');
    caption.textContent = data.caption;
    caption.style.cssText = 'display:block;margin-top:8px;color:#64748b;font-size:13px;line-height:1.6;text-align:center;';
    figure.appendChild(caption);
  }

  return figure;
}

CMS.registerEditorComponent({
  id: 'article-image',
  label: '画像ブロック（配置・幅・説明文）',
  icon: 'image',
  fields: [
    {
      name: 'src',
      label: '画像ファイル',
      widget: 'image',
      hint: '本文内に独立した画像ブロックとして挿入します。画像の位置と幅は下の項目で指定できます。'
    },
    {
      name: 'alt',
      label: '代替テキスト（画像の説明）',
      widget: 'string',
      hint: '画像が表示できない場合や読み上げ時に使われます。',
      required: false
    },
    {
      name: 'caption',
      label: '画像下のキャプション',
      widget: 'string',
      hint: '公開ページの画像の下に表示されます。空欄なら表示しません。',
      required: false
    },
    {
      name: 'align',
      label: '横位置',
      widget: 'select',
      hint: '画像の横方向の位置を選びます。',
      options: [
        { label: '左寄せ', value: 'left' },
        { label: '中央', value: 'center' },
        { label: '右寄せ', value: 'right' }
      ],
      default: 'center'
    },
    {
      name: 'width',
      label: '本文に対する画像幅',
      widget: 'select',
      hint: 'スマートフォンでは小さい幅も画面幅に合わせて表示します。',
      options: [
        { label: '50%', value: '50' },
        { label: '75%', value: '75' },
        { label: '100%', value: '100' }
      ],
      default: '100'
    }
  ],

  // Caption is optional; tolerate whitespace/newlines in the saved HTML.
  pattern: /^\\s*<figure\\s+class="article-image article-image--(?<align>left|center|right)"\\s+data-width="(?<width>50|75|100)"\\s*>\\s*<img\\s+src="(?<src>[^"]*)"\\s+alt="(?<alt>[^"]*)"\\s*\\/?>\\s*(?:<figcaption>(?<caption>[\\s\\S]*?)<\\/figcaption>\\s*)?<\\/figure>\\s*$/m,

  fromBlock: (match) => ({
    align: match.groups.align,
    width: match.groups.width,
    src: decodeHTML(match.groups.src),
    alt: decodeHTML(match.groups.alt),
    caption: decodeHTML(match.groups.caption ?? '')
  }),

  toBlock: (data) => {
    const align = ['left', 'center', 'right'].includes(data.align)
      ? data.align
      : 'center';

    const width = ['50', '75', '100'].includes(String(data.width))
      ? String(data.width)
      : '100';

    return `<figure class="article-image article-image--${align}" data-width="${width}"><img src="${escapeHTML(data.src)}" alt="${escapeHTML(data.alt)}"><figcaption>${escapeHTML(data.caption)}</figcaption></figure>`;
  },

  htmlSelector: 'figure.article-image',
  fromBlockHTML: (element) => ({
    align: element.classList.contains('article-image--left') ? 'left' : element.classList.contains('article-image--right') ? 'right' : 'center',
    width: element.dataset.width || '100',
    src: element.querySelector('img')?.getAttribute('src') || '',
    alt: element.querySelector('img')?.getAttribute('alt') || '',
    caption: element.querySelector('figcaption')?.textContent || ''
  }),
  toBlockHTML: (data = {}) => {
    const figure = document.createElement('figure');
    const img = document.createElement('img');
    const align = ['left', 'center', 'right'].includes(data.align) ? data.align : 'center';
    const width = ['50', '75', '100'].includes(String(data.width)) ? String(data.width) : '100';
    figure.className = `article-image article-image--${align}`;
    figure.dataset.width = width;
    img.setAttribute('src', data.src || '');
    img.setAttribute('alt', data.alt || '');
    figure.appendChild(img);
    if (data.caption) {
      const caption = document.createElement('figcaption');
      caption.textContent = data.caption;
      figure.appendChild(caption);
    }
    return figure;
  },
  toPreview: (data) => createImageFigure(data)
});

// CMS table block: creates an editable Markdown table at the cursor position.
function splitTableCells(line) {
  return String(line || '').trim().replace(/^\\|/, '').replace(/\\|$/, '').split('|')
    .map((cell) => cell.trim().replace(/\\\\\\|/g, '|'));
}

function markdownTableFromData(data = {}) {
  const headers = String(data.headers || '').split('|').map((cell) => cell.trim()).filter(Boolean);
  if (!headers.length) headers.push('項目', '内容');
  const rows = String(data.rows || '').split(/\r?\n/)
    .map((line) => line.trim()).filter(Boolean)
    .map((line) => line.split('|').map((cell) => cell.trim()));
  const escapeCell = (cell) => String(cell ?? '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
  const formatRow = (cells) => '| ' + headers.map((_, index) => escapeCell(cells[index] || '')).join(' | ') + ' |';
  const separator = '| ' + headers.map(() => '---').join(' | ') + ' |';
  return [formatRow(headers), separator, ...rows.map(formatRow)].join('\n');
}

function createTablePreview(markdown) {
  const wrapper = document.createElement('div');
  wrapper.style.cssText = 'max-width:100%;overflow-x:auto;padding:12px;border:1px solid #d5deea;border-radius:10px;background:#fff;';
  const table = document.createElement('table');
  table.style.cssText = 'width:100%;border-collapse:collapse;font-size:14px;line-height:1.6;';
  const lines = String(markdown || '').split(/\r?\n/).filter(Boolean);
  const header = splitTableCells(lines[0] || '');
  const bodyLines = lines.slice(2);

  const makeCell = (tag, value) => {
    const cell = document.createElement(tag);
    cell.textContent = value;
    cell.style.cssText = 'padding:8px 10px;border:1px solid #dbe3ec;text-align:left;vertical-align:top;';
    if (tag === 'th') cell.style.background = '#f1f5f9';
    return cell;
  };

  const thead = document.createElement('thead');
  const headerRow = document.createElement('tr');
  header.forEach((value) => headerRow.appendChild(makeCell('th', value)));
  thead.appendChild(headerRow);
  table.appendChild(thead);

  const tbody = document.createElement('tbody');
  bodyLines.forEach((line) => {
    const row = document.createElement('tr');
    splitTableCells(line).forEach((value) => row.appendChild(makeCell('td', value)));
    tbody.appendChild(row);
  });
  table.appendChild(tbody);
  wrapper.appendChild(table);
  return wrapper;
}

CMS.registerEditorComponent({
  id: 'article-table',
  label: '表（テーブル）を挿入',
  icon: 'table',
  fields: [
    {
      name: 'headers',
      label: '見出し行',
      widget: 'string',
      hint: '列ごとの見出しを「項目 | 内容」のように | で区切って入力します。'
    },
    {
      name: 'rows',
      label: 'データ行',
      widget: 'text',
      hint: '1行につき1行分のデータを入力し、列は | で区切ります。例：熊本 | 九州'
    }
  ],
  pattern: /^\\s*(?<table>\\|[^\\n]+\\|\\s*\\n\\|[\\s:|-]+\\|\\s*(?:\\n\\|[^\\n]+\\|\\s*)*)\\s*$/m,
  fromBlock: (match) => {
    const lines = match.groups.table.split(/\\r?\\n/).filter(Boolean);
    const headers = splitTableCells(lines[0]).join(' | ');
    const rows = lines.slice(2).map((line) => splitTableCells(line).join(' | ')).join('\\n');
    return { headers, rows };
  },
  toBlock: (data) => markdownTableFromData(data),
  htmlSelector: 'table.article-table',
  fromBlockHTML: (element) => ({
    headers: [...element.querySelectorAll('thead th')].map((cell) => cell.textContent || '').join(' | '),
    rows: [...element.querySelectorAll('tbody tr')].map((row) => [...row.cells].map((cell) => cell.textContent || '').join(' | ')).join('\\n')
  }),
  toBlockHTML: (data = {}) => {
    const source = markdownTableFromData(data).split(/\\r?\\n/);
    const table = document.createElement('table');
    table.className = 'article-table';
    const makeRow = (line, tag) => {
      const row = document.createElement('tr');
      splitTableCells(line).forEach((value) => {
        const cell = document.createElement(tag);
        cell.textContent = value;
        row.appendChild(cell);
      });
      return row;
    };
    const thead = document.createElement('thead');
    thead.appendChild(makeRow(source[0], 'th'));
    table.appendChild(thead);
    const tbody = document.createElement('tbody');
    source.slice(2).forEach((line) => tbody.appendChild(makeRow(line, 'td')));
    table.appendChild(tbody);
    return table;
  },
  toPreview: (data) => createTablePreview(markdownTableFromData(data))
});


// Gutenberg風の「補足・注意」ブロック。Markdown内に安全なHTMLとして保存します。
function createCallout(data = {}) {
  const type = ['info', 'tip', 'warning'].includes(data.type) ? data.type : 'info';
  const aside = document.createElement('aside');
  aside.className = `article-callout article-callout--${type}`;
  aside.style.cssText = 'margin:1.5em 0;padding:1em 1.2em;border-left:4px solid #4388c5;border-radius:8px;background:#eef6fc;line-height:1.8;';
  const title = document.createElement('strong');
  title.textContent = data.title || ({ info: '補足', tip: 'ポイント', warning: '注意' }[type]);
  title.style.cssText = 'display:block;margin-bottom:.4em;color:#245b8f;';
  const body = document.createElement('p');
  body.textContent = data.text || '';
  body.style.cssText = 'margin:0;white-space:pre-wrap;';
  if (type === 'warning') {
    aside.style.borderLeftColor = '#d58b35';
    aside.style.background = '#fff7ed';
    title.style.color = '#9a5416';
  } else if (type === 'tip') {
    aside.style.borderLeftColor = '#359b78';
    aside.style.background = '#effaf5';
    title.style.color = '#247457';
  }
  aside.append(title, body);
  return aside;
}

CMS.registerEditorComponent({
  id: 'article-callout',
  label: '補足・注意ブロック',
  icon: 'info',
  fields: [
    { name: 'type', label: '種類', widget: 'select', options: [
      { label: '補足', value: 'info' }, { label: 'ポイント', value: 'tip' }, { label: '注意', value: 'warning' }
    ], default: 'info' },
    { name: 'title', label: '見出し', widget: 'string', required: false },
    { name: 'text', label: '本文', widget: 'text' }
  ],
  pattern: /^<aside class="article-callout article-callout--(?<type>info|tip|warning)"><strong>(?<title>[\s\S]*?)<\/strong><p>(?<text>[\s\S]*?)<\/p><\/aside>$/m,
  fromBlock: (match) => ({
    type: match.groups.type,
    title: match.groups.title,
    text: match.groups.text.replace(/<br\s*\/?>/gi, '\n')
  }),
  toBlock: (data = {}) => {
    const type = ['info', 'tip', 'warning'].includes(data.type) ? data.type : 'info';
    const esc = (v) => escapeHTML(v).replace(/\r?\n/g, '<br>');
    const title = data.title || ({ info: '補足', tip: 'ポイント', warning: '注意' }[type]);
    return `<aside class="article-callout article-callout--${type}"><strong>${esc(title)}</strong><p>${esc(data.text || '')}</p></aside>`;
  },
  htmlSelector: 'aside.article-callout',
  fromBlockHTML: (element) => ({
    type: [...element.classList].find((name) => name.startsWith('article-callout--'))?.replace('article-callout--', '') || 'info',
    title: element.querySelector('strong')?.textContent || '',
    text: element.querySelector('p')?.textContent || ''
  }),
  toBlockHTML: (data = {}) => createCallout(data),
  toPreview: (data) => createCallout(data)
});

// CTAリンクを、本文中の独立したブロックとして挿入。
CMS.registerEditorComponent({
  id: 'article-button',
  label: 'リンクボタン',
  icon: 'link',
  fields: [
    { name: 'label', label: 'ボタンの文言', widget: 'string' },
    { name: 'url', label: 'リンク先URL', widget: 'string' },
    { name: 'newTab', label: '新しいタブで開く', widget: 'boolean', default: false }
  ],
  pattern: /^<p class="article-button-wrap"><a class="article-button" href="(?<url>[^"]*)"(?<target> target="_blank" rel="noopener noreferrer")?>(?<label>[\s\S]*?)<\/a><\/p>$/m,
  fromBlock: (match) => ({ url: decodeHTML(match.groups.url), label: decodeHTML(match.groups.label), newTab: Boolean(match.groups.target) }),
  toBlock: (data = {}) => {
    const url = escapeHTML(data.url || '#');
    const label = escapeHTML(data.label || '詳しく見る');
    const target = data.newTab ? ' target="_blank" rel="noopener noreferrer"' : '';
    return `<p class="article-button-wrap"><a class="article-button" href="${url}"${target}>${label}</a></p>`;
  },
  htmlSelector: 'p.article-button-wrap',
  fromBlockHTML: (element) => {
    const link = element.querySelector('a.article-button');
    return { label: link?.textContent || '', url: link?.getAttribute('href') || '', newTab: link?.getAttribute('target') === '_blank' };
  },
  toBlockHTML: (data = {}) => {
    const p = document.createElement('p');
    p.className = 'article-button-wrap';
    const a = document.createElement('a');
    a.className = 'article-button';
    a.setAttribute('href', data.url || '#');
    a.textContent = data.label || '詳しく見る';
    if (data.newTab) {
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener noreferrer');
    }
    p.appendChild(a);
    return p;
  },
  toPreview: (data = {}) => {
    const p = document.createElement('p');
    p.style.cssText = 'margin:1.2em 0;';
    const a = document.createElement('span');
    a.textContent = data.label || '詳しく見る';
    a.style.cssText = 'display:inline-block;padding:.7em 1.5em;border-radius:999px;background:#3288b8;color:white;font-weight:700;';
    p.appendChild(a);
    return p;
  }
});
