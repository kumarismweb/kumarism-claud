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

export default defineConfig({
  site: 'https://kumarismweb.github.io',
  base,
  output: 'static',
  markdown: {
    remarkPlugins: [prefixRootRelativeMarkdownUrls]
  }
});
