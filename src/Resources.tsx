import { useState } from 'react'
import { ArrowUpRight, Bookmark, Download, LibraryBig, Search } from 'lucide-react'
import { downloadBlob } from './download'
import { Panel, usePanelLink } from './Panel'
import { skills, type Resource } from './profile'
import { useTravel } from './travel'
import './resources.css'

const entries = skills.flatMap((category) =>
  category.items.map((item) => ({ ...item, category: category.name })),
)
const key = 'trace.resources'

function loadSaved() {
  try {
    const names: unknown = JSON.parse(localStorage.getItem(key) || '[]')
    if (Array.isArray(names))
      return entries.filter((item) => names.includes(item.name)).map((item) => item.name)
  } catch {
    // Saving within the current visit still works when storage is blocked.
  }
  return []
}

export function ResourceLinks({ item }: { item: Resource }) {
  return (
    <div className="resource-links">
      <a
        href={item.guide}
        target="_blank"
        rel="noreferrer"
        aria-label={item.name + ' official ' + (item.material || 'guide')}
        title={item.detail}
      >
        {item.material || 'Guide'}
        <ArrowUpRight />
      </a>
      <a
        href={item.license}
        target="_blank"
        rel="noreferrer"
        aria-label={item.name + ' license · ' + item.terms}
        title={item.terms}
      >
        License
        <ArrowUpRight />
      </a>
      <a
        href={item.source}
        target="_blank"
        rel="noreferrer"
        aria-label={item.name + ' source code on GitHub'}
        title="View the project file on GitHub"
      >
        Code
        <ArrowUpRight />
      </a>
    </div>
  )
}

function exportList(items: Resource[]) {
  const text = items
    .map((item) =>
      [
        '## ' + item.name,
        item.detail,
        '- [Official material](' + item.guide + ')',
        '- [' + item.terms + '](' + item.license + ')',
        '- [Project code](' + item.source + ')',
      ].join('\n'),
    )
    .join('\n\n')
  downloadBlob(
    new Blob(['# Project toolkit\n\n' + text + '\n'], { type: 'text/markdown;charset=utf-8' }),
    'toolkit-links.md',
  )
}

export function ResourceLibrary() {
  const { collect } = useTravel()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [saved, setSaved] = useState(loadSaved)
  const [onlySaved, setOnlySaved] = useState(false)
  const words = query.trim().toLowerCase().split(/\s+/)
  const matches = entries.filter((item) => {
    if (onlySaved && !saved.includes(item.name)) return false
    const text = [item.name, item.category, item.terms, item.detail].join(' ').toLowerCase()
    return words.every((word) => text.includes(word))
  })

  function toggle(name: string) {
    const next = saved.includes(name) ? saved.filter((item) => item !== name) : [...saved, name]
    setSaved(next)
    if (next.length > saved.length) collect('resource')
    try {
      localStorage.setItem(key, JSON.stringify(next))
    } catch {
      /* Session only. */
    }
  }
  function reset() {
    setQuery('')
    setOnlySaved(false)
  }
  function show() {
    reset()
    setOpen(true)
  }
  const trigger = usePanelLink('#resources', show)
  return (
    <>
      <button ref={trigger} className="library-open" aria-haspopup="dialog" onClick={show}>
        <LibraryBig />
        Resource library <span>{entries.length}</span>
        <Search />
      </button>
      {open && (
        <Panel title="Resource library" dismiss={() => setOpen(false)}>
          <div className="library">
            <p>Search by tool or license. Bookmark resources to revisit on this device.</p>
            <div className="library-search">
              <label>
                <Search size={18} />
                <input
                  type="search"
                  aria-label="Search resources"
                  placeholder="Search…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </label>
              <button
                title="Show saved resources"
                aria-pressed={onlySaved}
                onClick={() => setOnlySaved(!onlySaved)}
              >
                <Bookmark size={17} fill={onlySaved ? 'currentColor' : 'none'} />
                Saved {saved.length}
              </button>
            </div>
            <div className="library-total">
              <span role="status">
                {matches.length} {matches.length === 1 ? 'resource' : 'resources'}
              </span>
              <button disabled={!matches.length} onClick={() => exportList(matches)}>
                <Download size={16} /> Export links
              </button>
            </div>
            <ul>
              {matches.map((item) => {
                const marked = saved.includes(item.name)
                return (
                  <li key={item.name}>
                    <button
                      aria-pressed={marked}
                      title={marked ? 'Remove bookmark' : 'Save resource'}
                      aria-label={'Bookmark ' + item.name}
                      onClick={() => toggle(item.name)}
                    >
                      <Bookmark fill={marked ? 'currentColor' : 'none'} size={20} />
                    </button>
                    <div>
                      <h4>{item.name}</h4>
                      <p>{item.detail}</p>
                      <p>{item.terms}</p>
                    </div>
                    <ResourceLinks item={item} />
                  </li>
                )
              })}
            </ul>
            {!matches.length && (
              <div className="library-empty">
                <p>
                  {onlySaved && !saved.length
                    ? 'No bookmarks yet. Use the bookmark beside a resource to save it.'
                    : 'No resources match your search.'}
                </p>
                <button onClick={reset}>Show all resources</button>
              </div>
            )}
            <div className="library-notes">
              <p>
                Each license covers the named tool, font or document. The project files link to this
                portfolio and ThinkTrace on GitHub.
              </p>
              {import.meta.env.PROD && (
                <a href="./licenses.txt" target="_blank" rel="noreferrer">
                  Third-party notices <ArrowUpRight size={16} />
                </a>
              )}
            </div>
          </div>
        </Panel>
      )}
    </>
  )
}
