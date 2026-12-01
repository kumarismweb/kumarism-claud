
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

  toPreview: (data) => createImageFigure(data)
});

// CMS table block: creates an editable Markdown table at the cursor position.
function splitTableCells(line) {
  return line.trim().replace(/^\\|/, '').replace(/\\|$/, '').split('|')
    .map((cell) => cell.trim().replace(/\\\\\\|/g, '|'));
}

function markdownTableFromData(data) {
  const headers = String(data.headers || '').split('|').map((cell) => cell.trim()).filter(Boolean);
  if (!headers.length) headers.push('項目', '内容');

  const rows = String(data.rows || '').split(/\\r?\\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => line.split('|').map((cell) => cell.trim()));

  const escapeCell = (cell) => String(cell ?? '').replace(/\\|/g, '\\\\|').replace(/\\r?\\n/g, ' ');
  const formatRow = (cells) => '| ' + headers.map((_, index) => escapeCell(cells[index] || '')).join(' | ') + ' |';
  const separator = '| ' + headers.map(() => '---').join(' | ') + ' |';

  return [formatRow(headers), separator, ...rows.map(formatRow)].join('\\n');
}

function createTablePreview(markdown) {
  const wrapper = document.createElement('div');
  wrapper.style.cssText = 'max-width:100%;overflow-x:auto;padding:12px;border:1px solid #d5deea;border-radius:10px;background:#fff;';
  const table = document.createElement('table');
  table.style.cssText = 'width:100%;border-collapse:collapse;font-size:14px;line-height:1.6;';
  const lines = String(markdown || '').split(/\\r?\\n/).filter(Boolean);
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
  toPreview: (data) => createTablePreview(markdownTableFromData(data))
});
