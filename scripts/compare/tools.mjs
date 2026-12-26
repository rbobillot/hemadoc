// What each tool needs to build the same pages. The Dockerfile beside this file installs it with the
// defaults of its own starter. `adapt` writes the input that is laid over that starter, from the
// repository of bench-repos.mjs. It changes what the tool can't read, and it follows one rule: the
// tool gives a reader search and coloured code where it can do so by itself, turned on if it is off
// by default. Every change is in `changes`, which the report prints.
import { cpSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

const write = (path, text) => { mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, text) }

// The pages of a repository: `section-00/page-0001.md`, and the README as `''`.
function pages(repo) {
  const rest = readdirSync(join(repo, 'docs'), { recursive: true }).filter(path => path.endsWith('.md')).sort()
  return ['', ...rest].map(name => ({ name, text: readFileSync(join(repo, name ? `docs/${name}` : 'README.md'), 'utf8') }))
}
const sections = list => [...new Set(list.filter(page => page.name).map(page => page.name.split('/')[0]))]
// The README moves beside the sections, so its links lose `docs/`.
const beside = text => text.replaceAll('](docs/', '](')
// The first line is the title, `# Page 7: some words`.
const titled = text => ({ title: text.slice(2, text.indexOf('\n')), body: text.slice(text.indexOf('\n') + 1) })
const two = n => String(n).padStart(2, '0')
const where = n => `section-${two(Math.floor(n / 50))}/page-${String(n).padStart(4, '0')}`

// Material colours no code until this is in mkdocs.yml.
const MKDOCS_COLOURS = 'markdown_extensions:\n  - pymdownx.highlight\n  - pymdownx.superfences\n'

export const TOOLS = {
  hemadoc: {
    title: 'hemadoc',
    search: 'built in',
    // What opens the search and where to type, for the check that it finds a page.
    finds: ['[id="hd:find"]', '[id="hd:search"] input'],
    searchIndex: /hemadoc-assets\/search\.js$/,
    changes: 'none: the repository as it is',
    adapt: (repo, into) => cpSync(repo, into, { recursive: true }),
    command: ['hemadoc', 'build', '--repository', 'owner/name', '--out', '/site-out'],
    out: '/site-out',
    url: n => `docs/${where(n)}.html`,
    version: ['hemadoc', '--version'],
  },
  mkdocs: {
    title: 'MkDocs Material',
    search: 'built in, on by default',
    finds: ['.md-search__input', '.md-search__input'],
    searchIndex: /search_index\.json$/,
    changes: 'the README is `docs/index.md`; code colours turned on (`pymdownx.highlight` and `superfences`, as Material\'s own reference says)',
    adapt: (repo, into) => {
      for (const { name, text } of pages(repo)) write(join(into, 'docs', name || 'index.md'), name ? text : beside(text))
      write(join(into, 'mkdocs.yml'), `site_name: My Docs\ntheme:\n  name: material\n${MKDOCS_COLOURS}`)
    },
    command: ['mkdocs', 'build'],
    out: '/site/site',
    url: n => `${where(n)}/`,
    version: ['python', '-c', 'from importlib.metadata import version as v; print("mkdocs", v("mkdocs") + ", material", v("mkdocs-material"))'],
  },
  docusaurus: {
    title: 'Docusaurus',
    search: 'none built in (its docs point to Algolia)',
    changes: 'code colours for shell turned on (`prism.additionalLanguages`), without which the starter colours no `sh` block; HTML comments are written as MDX comments, which the starter\'s MDX does not read otherwise; the README is `docs/intro.md`, the page the starter links to; the starter\'s sample docs and blog are removed',
    adapt: (repo, into) => { for (const { name, text } of pages(repo)) write(join(into, 'docs', name || 'intro.md'), (name ? text : beside(text)).replace(/<!-- (.*?) -->/g, '{/* $1 */}')) },
    prepare: 'sed -i "s/darkTheme: prismThemes.dracula,/& additionalLanguages: [\'bash\'],/" docusaurus.config.js && grep -q additionalLanguages docusaurus.config.js',
    command: ['node_modules/.bin/docusaurus', 'build'],
    out: '/site/build',
    url: n => `docs/${where(n)}`,
    version: ['node', '-p', 'require("@docusaurus/core/package.json").version + ", node " + process.version'],
    cache: true,
    node: true,
  },
  vitepress: {
    title: 'VitePress',
    search: 'built in (`local`), turned on',
    searchIndex: /localSearchIndex/,
    finds: ['.DocSearch-Button', '#localsearch-input'],
    changes: 'the README is `index.md`; a written sidebar with one collapsed group per folder, as VitePress makes none; local search turned on',
    adapt: (repo, into) => {
      const list = pages(repo)
      for (const { name, text } of list) write(join(into, name || 'index.md'), name ? text : beside(text))
      const sidebar = sections(list).map(section => ({
        text: section, collapsed: true,
        items: list.filter(page => page.name.startsWith(`${section}/`)).map(page => ({ text: titled(page.text).title, link: `/${page.name.slice(0, -3)}` })),
      }))
      const config = { title: 'Benchmark', description: 'A VitePress Site', themeConfig: { search: { provider: 'local' }, nav: [{ text: 'Home', link: '/' }], sidebar, socialLinks: [{ icon: 'github', link: 'https://github.com/vuejs/vitepress' }] } }
      write(join(into, '.vitepress/config.mjs'), `export default ${JSON.stringify(config)}\n`)
    },
    command: ['node_modules/.bin/vitepress', 'build'],
    out: '/site/.vitepress/dist',
    url: n => `${where(n)}.html`,
    version: ['node', '-p', 'require("./node_modules/vitepress/package.json").version + ", node " + process.version'],
    node: true,
  },
  starlight: {
    title: 'Starlight',
    search: 'built in (Pagefind), on by default',
    finds: ['button[data-open-modal]', '#starlight__search input'],
    searchIndex: /pagefind\/(index|fragment)\//,
    changes: 'the title moves to front matter, which Starlight requires; links to `.md` files become links to their pages, which Astro does not do itself; the README is `index.md`; the sample pages and their sidebar are removed',
    adapt: (repo, into) => {
      for (const { name, text } of pages(repo)) {
        const { title, body } = titled(text)
        const linked = name
          ? body.replace(/\]\(\.\.\/(section-\d+\/page-\d+)\.md\)/g, '](../../$1/)')
          : body.replace(/\]\(docs\/(section-\d+\/page-\d+)\.md\)/g, ']($1/)')
        write(join(into, 'src/content/docs', name || 'index.md'), `---\ntitle: ${JSON.stringify(title)}\n---\n${linked}`)
      }
    },
    command: ['node_modules/.bin/astro', 'build'],
    out: '/site/dist',
    url: n => `${where(n)}/`,
    version: ['node', '-p', 'require("./node_modules/@astrojs/starlight/package.json").version + ", astro " + require("./node_modules/astro/package.json").version + ", node " + process.version'],
    cache: true,
    node: true,
  },
  mdbook: {
    title: 'mdBook',
    search: 'built in, on by default',
    searchIndex: /searchindex/,
    finds: ['#mdbook-search-toggle', '#mdbook-searchbar'],
    // Its highlighter finds nothing to colour in the commands of these pages.
    uncoloured: true,
    changes: 'a written `SUMMARY.md` that lists every page, with one empty chapter per folder; the README is `src/README.md`',
    adapt: (repo, into) => {
      const list = pages(repo)
      for (const { name, text } of list) write(join(into, 'src', name || 'README.md'), name ? text : beside(text))
      const chapters = sections(list).map(section => `- [${section}]()\n${list.filter(page => page.name.startsWith(`${section}/`)).map(page => `  - [${titled(page.text).title}](${page.name})`).join('\n')}`)
      write(join(into, 'src/SUMMARY.md'), `# Summary\n\n[Introduction](README.md)\n\n${chapters.join('\n')}\n`)
    },
    command: ['mdbook', 'build'],
    out: '/site/book',
    url: n => `${where(n)}.html`,
    version: ['mdbook', '--version'],
  },
  hugo: {
    title: 'Hugo with the Book theme',
    search: 'built in to the theme, on by default',
    searchIndex: /search-data.*\.json$/,
    finds: ['#book-search-input', '#book-search-input'],
    changes: 'the starter turns on a service worker that fetches every page (`BookServiceWorker: precache`), left on; pages are under `content/docs/`, each with its title in front matter; an `_index.md` per folder; `--baseURL /`, as the starter names a local server; the content is committed to git in the container, which the starter reads',
    adapt: (repo, into) => {
      const list = pages(repo)
      for (const { name, text } of list) write(join(into, 'content', name ? `docs/${name}` : '_index.md'), `---\ntitle: ${JSON.stringify(titled(text).title)}\n---\n${text}`)
      write(join(into, 'content/docs/_index.md'), '---\ntitle: Docs\n---\n')
      for (const section of sections(list)) write(join(into, 'content/docs', section, '_index.md'), `---\ntitle: ${section}\n---\n`)
    },
    prepare: 'git init -q && git add -A && git -c user.name=b -c user.email=b@example.com commit -qm b',
    command: ['hugo', '--minify', '--baseURL', '/'],
    out: '/site/public',
    url: n => `docs/${where(n)}/`,
    version: ['sh', '-c', 'hugo version | cut -d- -f1'],
    cache: true,
  },
  zola: {
    title: 'Zola with the Goyo theme',
    search: 'built in, off by default, turned on',
    searchIndex: /search_index/,
    finds: ['#search-modal', '#search'],
    changes: 'the title moves to front matter, which the theme shows; links are written as `@/`, Zola\'s own form; an `_index.md` per folder; search and code colours turned on',
    adapt: (repo, into) => {
      const list = pages(repo)
      for (const { name, text } of list) {
        const { title, body } = titled(text)
        const linked = name
          ? body.replace(/\]\(\.\.\/(section-\d+\/page-\d+\.md)\)/g, '](@/$1)')
          : body.replace(/\]\(docs\/(section-\d+\/page-\d+\.md)\)/g, '](@/$1)')
        write(join(into, 'content', name || '_index.md'), `+++\ntitle = ${JSON.stringify(title)}\n+++\n${linked}`)
      }
      for (const section of sections(list)) write(join(into, 'content', section, '_index.md'), `+++\ntitle = "${section}"\nsort_by = "title"\n+++\n`)
      write(join(into, 'config.toml'), 'base_url = "/"\ntitle = "Benchmark"\ntheme = "goyo"\nbuild_search_index = true\n\n[markdown.highlighting]\ntheme = "github-dark"\n\n[extra.theme]\ncolorset = "dark"\nbrightness = "normal"\ndisable_toggle = false\ndefault_theme_dark = "goyo-dark"\ndefault_theme_light = "goyo-light"\n\n[extra.sidebar]\nexpand_depth = 1\ndisable_root_hide = false\n\n[extra.logo]\ntext = "Benchmark"\n')
    },
    command: ['zola', 'build'],
    out: '/site/public',
    url: n => `${where(n)}/`,
    version: ['zola', '--version'],
  },
}

// Variants of a tool: the same image, another input. `section` marks those with a documented option
// that limits the sidebar to the current section, as hemadoc's is above 300 pages. Starlight, Hugo
// Book and Zola Goyo have no such option. mdBook's sidebar is one script for the whole site and is
// not written into its pages.
const variant = (of, title, changes, more, extra) => ({ ...TOOLS[of], of, title, changes, adapt: (repo, into) => { TOOLS[of].adapt(repo, into); more(repo, into) }, ...extra })
const limited = (of, changes, more) => variant(of, `${TOOLS[of].title}, section sidebar`, changes, more, { section: true })
// Takes text out of a file of the input, and fails when it is not there.
const without = (file, ...texts) => (repo, into) => {
  let text = readFileSync(join(into, file), 'utf8')
  for (const taken of texts) {
    if (!text.includes(taken)) throw new Error(`${file} has no ${taken}`)
    text = text.replace(taken, '')
  }
  write(join(into, file), text)
}
TOOLS['mkdocs-section'] = limited('mkdocs', '`navigation.prune`', (repo, into) => {
  write(join(into, 'mkdocs.yml'), `site_name: My Docs\ntheme:\n  name: material\n  features:\n    - navigation.prune\n${MKDOCS_COLOURS}`)
})
TOOLS['docusaurus-section'] = limited('docusaurus', 'one sidebar per folder', (repo, into) => {
  const bars = sections(pages(repo)).map((section, i) => [i === 0 ? 'tutorialSidebar' : section, [...(i === 0 ? [{ type: 'doc', id: 'intro' }] : []), { type: 'autogenerated', dirName: section }]])
  write(join(into, 'sidebars.js'), `export default ${JSON.stringify(Object.fromEntries(bars))}\n`)
})
TOOLS['vitepress-section'] = limited('vitepress', 'one sidebar per folder', (repo, into) => {
  const file = join(into, '.vitepress/config.mjs')
  const config = JSON.parse(readFileSync(file, 'utf8').slice('export default '.length))
  config.themeConfig.sidebar = Object.fromEntries(config.themeConfig.sidebar.map(group => [`/${group.text}/`, [{ ...group, collapsed: false }]]))
  write(file, `export default ${JSON.stringify(config)}\n`)
})
// What the rule of the comparison costs: search and coloured code turned off again, where `adapt`
// turned them on because the tool does not by itself.
const NO_SEARCH = '"search":{"provider":"local"},'
const ZOLA_SEARCH = 'build_search_index = true\n', ZOLA_COLOURS = '[markdown.highlighting]\ntheme = "github-dark"\n\n'
TOOLS['mkdocs-plain'] = variant('mkdocs', 'MkDocs Material, no colours (its default)', 'the README is `docs/index.md`', without('mkdocs.yml', MKDOCS_COLOURS), { search: 'built in, on by default', uncoloured: true })
TOOLS['docusaurus-plain'] = variant('docusaurus', 'Docusaurus, no colours for shell (its default)', 'as for Docusaurus, without the colours', () => {}, { prepare: undefined, uncoloured: true })
TOOLS['zola-plain'] = variant('zola', 'Zola with Goyo, no search or colours (its default)', 'as for Zola with Goyo, without search and colours', without('config.toml', ZOLA_SEARCH, ZOLA_COLOURS), { search: 'off', searchIndex: undefined, finds: undefined, uncoloured: true })
TOOLS['zola-nosearch'] = variant('zola', 'Zola with Goyo, no search', 'as for Zola with Goyo, without search', without('config.toml', ZOLA_SEARCH), { search: 'off', searchIndex: undefined, finds: undefined })
TOOLS['vitepress-nosearch'] = variant('vitepress', 'VitePress, no search (its default)', 'as for VitePress, without search', without('.vitepress/config.mjs', NO_SEARCH), { search: 'off', searchIndex: undefined, finds: undefined })
TOOLS['vitepress-section-nosearch'] = variant('vitepress-section', 'VitePress, no search, section sidebar', 'one sidebar per folder, without search', without('.vitepress/config.mjs', NO_SEARCH), { of: 'vitepress', section: true, search: 'off', searchIndex: undefined, finds: undefined })
