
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
