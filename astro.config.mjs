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

// WordPress self-embeds are hidden iframes pointing back to the retired
// WordPress domain. The article already contains the visible link immediately
// before each embed, so remove only those obsolete iframe elements.
function stripLegacyWordPressEmbeds() {
  return (tree) => {
    const visit = (node) => {
      if (node.type === 'html' && typeof node.value === 'string') {
        node.value = node.value.replace(
          /<iframe\b(?=[^>]*\bsrc=["']https?:\/\/(?:www\.)?kumarism\.jp\/)[^>]*>[\s\S]*?<\/iframe>/gi,
          ''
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
