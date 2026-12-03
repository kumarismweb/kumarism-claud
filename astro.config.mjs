import { defineConfig } from 'astro/config';

const base = '/kumarism';

function prefixRootRelativeMarkdownUrls() {
  return (tree) => {
    const visit = (node) => {
      if ((node.type === 'image' || node.type === 'link') &&
          typeof node.url === 'string' &&
          node.url.startsWith('/') &&
          !node.url.startsWith('//') &&
          !node.url.startsWith(base + '/')) {
        node.url = base + node.url;
      }
      for (const child of node.children || []) visit(child);
    };
    visit(tree);
  };
}

function stripLegacyWordPressEmbeds() {
  return (tree) => {
    const visit = (node) => {
      if (node.type === 'html' && typeof node.value === 'string') {
        // Drop hidden WordPress self-embed iframes; their visible blockquote links remain.
        node.value = node.value.replace(
          /<iframe\b(?=[^>]*\bsrc=["']https?:\/\/(?:www\.)?kumarism\.jp\/)[^>]*>[\s\S]*?<\/iframe>/gi,
          ''
        );
        // Convert both anchor URLs and plain-text URLs left in old article HTML.
        node.value = node.value.replace(
          /https?:\/\/(?:www\.)?kumarism\.jp(?:\/([^\s"'<>]*))?/gi,
          (_match, rawPath = '') => {
            const path = rawPath.split(/[?#]/)[0].replace(/\/+$/, '');
            if (!path) return '/kumarism/';
            if (path.startsWith('wp-content/uploads/')) {
              return '/kumarism/images/wordpress/' + path.slice('wp-content/uploads/'.length);
            }
            if (path.startsWith('category/')) {
              return '/kumarism/categories/' + path.slice('category/'.length) + '/';
            }
            const slug = path.split('/').pop();
            return '/kumarism/articles/' + slug + '/';
          }
        );
      }
      for (const child of node.children || []) visit(child);
    };
    visit(tree);
  };
}

export default defineConfig({
  site: 'https://kumarismweb.github.io',
  base,
  output: 'static',
  markdown: {
    remarkPlugins: [prefixRootRelativeMarkdownUrls, stripLegacyWordPressEmbeds]
  }
});
