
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

  img.src = data.src || '';
  img.alt = data.alt || '';

  figure.appendChild(img);

  if (data.caption) {
    const caption = document.createElement('figcaption');
    caption.textContent = data.caption;
    figure.appendChild(caption);
  }

  return figure;
}

CMS.registerEditorComponent({
  id: 'article-image',
  label: '画像（配置・サイズ設定）',
  icon: 'image',
  fields: [
    {
      name: 'src',
      label: '画像',
      widget: 'image'
    },
    {
      name: 'alt',
      label: '代替テキスト',
      widget: 'string',
      required: false
    },
    {
      name: 'caption',
      label: 'キャプション',
      widget: 'string',
      required: false
    },
    {
      name: 'align',
      label: '配置',
      widget: 'select',
      options: [
        { label: '左寄せ', value: 'left' },
        { label: '中央', value: 'center' },
        { label: '右寄せ', value: 'right' }
      ],
      default: 'center'
    },
    {
      name: 'width',
      label: '画像の表示幅',
      widget: 'select',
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
