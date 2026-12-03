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
        node.value = node.value.replace(
          /<iframe\b(?=[^>]*\bsrc=["']https?:\/\/(?:www\.)?kumarism\.jp\/)[^>]*>[\s\S]*?<\/iframe>/gi,
          ''
        );
        node.value = node.value.replace(
          /(\bhref=["'])https?:\/\/(?:www\.)?kumarism\.jp\/([^"'?#]*)(?:[?#][^"']*)?(["'])/gi,
          (_match, prefix, rawPath, suffix) => {
            const path = rawPath.replace(/\/+$/, '');
            if (!path) return prefix + '/kumarism/' + suffix;
            if (path.startsWith('wp-content/uploads/')) {
              return prefix + '/kumarism/images/wordpress/' + path.slice('wp-content/uploads/'.length) + suffix;
            }
            if (path.startsWith('category/')) {
              return prefix + '/kumarism/categories/' + path.slice('category/'.length) + '/' + suffix;
            }
            const slug = path.split('/').pop();
            return prefix + '/kumarism/articles/' + slug + '/' + suffix;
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
