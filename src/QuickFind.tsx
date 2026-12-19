import { useId, useLayoutEffect, useRef, useState } from 'react'
import {
  ArrowUpRight,
  BookOpen,
  Braces,
  CalendarDays,
  CodeXml,
  CornerDownLeft,
  FileText,
  Gamepad2,
  Home,
  Layers,
  LibraryBig,
  Mail,
  Map,
  Mountain,
  Music2,
  NotebookPen,
  Palette,
  Puzzle,
  Search,
  Send,
  Telescope,
  Ticket,
  TrainFront,
  Trees,
  X,
  type LucideIcon,
} from 'lucide-react'
import { projects, skills } from './profile'
import { experiments } from './Activities'
import './quick-find.css'

const filters = ['All', 'Projects', 'Activities', 'Toolkit', 'Chapters'] as const
type Category = (typeof filters)[number]
type Result = {
  name: string
  group: Exclude<Category, 'All'>
  detail: string
  href: string
  Icon?: LucideIcon
  image?: string
  keywords?: string
}

const chapters: [string, string, string, LucideIcon][] = [
  ['Introduction', 'home', 'Start of the journey', Home],
  ['About me', 'about', 'Behind the code', BookOpen],
  ['Project toolkit', 'skills', 'Skills, materials and licenses', Braces],
  ['Selected work', 'projects', 'Browse all three projects', CodeXml],
  ['Creative lab', 'lab', 'Experiments with code', Gamepad2],
  ['Journey', 'journey', 'What I’m learning', TrainFront],
  ['Play', 'play', 'Flight, puzzles and games', Send],
  ['Get in touch', 'contact', 'Contact and GitHub', Mail],
]

const tools: Result[] = skills.flatMap(({ name: category, items }) =>
  items.map((item) => ({
    name: item.name,
    group: 'Toolkit' as const,
    detail: category,
    keywords: item.detail + ' ' + item.terms + ' license code',
    Icon: LibraryBig,
    href: '#resources/' + encodeURIComponent(item.name),
  })),
)

const results: Result[] = [
  ...projects.map((p) => ({
    name: p.name || 'Project ' + p.id,
    group: 'Projects' as const,
    detail: p.technologies?.join(' · ') || 'View project',
    keywords: p.description,
    href: '#project/' + p.id,
    image: p.image,
  })),
  {
    name: 'Portfolio overview',
    group: 'Chapters',
    detail: 'Projects, skills and a one-page PDF',
    Icon: FileText,
    keywords: 'download summary resume about',
    href: './overview/',
  },
  {
    name: 'Travel log',
    group: 'Activities',
    detail: 'Map, stamps and wallpapers',
    Icon: Map,
    href: '#map',
  },
  {
    name: 'Palette studio',
    group: 'Activities',
    detail: 'Pick colors and check contrast',
    keywords: 'css colour wcag',
    Icon: Palette,
    href: '#palette',
  },
  {
    name: experiments.loop.title,
    group: 'Activities',
    detail: 'Compose a melody',
    keywords: 'sound music instrument share melody',
    Icon: Music2,
    href: '#loop',
  },
  {
    name: 'Paper flight',
    group: 'Activities',
    detail: 'Fly through golden rings',
    keywords: 'game plane',
    Icon: Send,
    href: '#flight',
  },
  {
    name: 'Play Starfall',
    group: 'Activities',
    detail: 'Catch stars and draw your sky',
    keywords: 'game constellation',
    Icon: Telescope,
    href: './sky/',
  },
  {
    name: experiments.ticket.title,
    group: 'Activities',
    detail: 'Print a railway souvenir',
    Icon: Ticket,
    href: '#ticket',
  },
  {
    name: experiments.print.title,
    group: 'Activities',
    detail: 'Generate a landscape',
    Icon: Mountain,
    href: '#print',
  },
  {
    name: experiments.trail.title,
    group: 'Activities',
    detail: 'Compare pathfinding algorithms',
    keywords: 'search bfs dfs',
    Icon: Trees,
    href: '#trail',
  },
  {
    name: experiments.pairs.title,
    group: 'Activities',
    detail: 'Match illustrated cards',
    keywords: 'game',
    Icon: Layers,
    href: '#pairs',
  },
  {
    name: experiments.puzzle.title,
    group: 'Activities',
    detail: 'Rebuild a picture',
    keywords: 'game',
    Icon: Puzzle,
    href: '#puzzle',
  },
  {
    name: 'Daily challenge',
    group: 'Activities',
    detail: 'A new scene puzzle every day',
    keywords: 'puzzle game swap',
    Icon: CalendarDays,
    href: '#daily',
  },
  {
    name: 'Field notes',
    group: 'Activities',
    detail: 'Sketches from the build',
    Icon: NotebookPen,
    href: '#notes',
  },
  {
    name: 'Make a postcard',
    group: 'Activities',
    detail: 'Write a greeting and save it',
    Icon: Mail,
    href: '#postcard',
  },
  {
    name: 'Resource library',
    group: 'Toolkit',
    detail: 'Guides, licenses and bookmarks',
    Icon: LibraryBig,
    href: '#resources',
  },
  ...tools,
  ...chapters.map(([name, id, detail, Icon]) => ({
    name,
    group: 'Chapters' as const,
    detail,
    Icon,
    href: '#' + id,
  })),
]

function matches(filter: Category, query: string) {
  const text = query.trim().toLowerCase()
  const words = text.split(/\s+/)
  const rank = (item: Result) =>
    item.name.toLowerCase() === text ? 0 : item.name.toLowerCase().startsWith(text) ? 1 : 2
  return results
    .filter((item) => {
      if (filter !== 'All' && filter !== item.group) return false
      const terms = [item.name, item.group, item.detail, item.keywords, item.href]
        .join(' ')
        .toLowerCase()
      return words.every((word) => terms.includes(word))
    })
    .sort((a, b) => rank(a) - rank(b))
}

export function QuickFind({ dismiss }: { dismiss: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const id = useId()
  const [query, setQuery] = useState('')
  const [filter, choose] = useState<Category>('All')
  const [index, select] = useState(0)
  const visible = matches(filter, query)

  useLayoutEffect(() => {
    const modal = dialog.current!
    modal.showModal()
    input.current!.focus()
    return () => modal.close()
  }, [])
  useLayoutEffect(() => {
    list.current?.children[index]?.scrollIntoView({ block: 'nearest' })
  }, [index, filter, query])

  function changeFilter(group: Category) {
    choose(group)
    select(0)
    input.current?.focus()
  }
  return (
    <dialog
      className="finder"
      data-lenis-prevent
      aria-label="Quick find"
      ref={dialog}
      onCancel={dismiss}
      onClick={(e) => {
        if (e.currentTarget === e.target) dismiss()
      }}
    >
      <div className="find-field">
        <Search aria-hidden="true" />
        <input
          ref={input}
          type="text"
          role="combobox"
          aria-label="Quick find"
          autoComplete="off"
          spellCheck="false"
          placeholder="Find a project, game or tool"
          enterKeyHint="go"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            select(0)
          }}
          aria-expanded="true"
          aria-controls={id}
          aria-autocomplete="list"
          aria-activedescendant={visible.length ? id + '-' + index : undefined}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return
            if (event.key === 'Escape' && query) {
              event.preventDefault()
              setQuery('')
              select(0)
            }
            if (!visible.length) return
            if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
              event.preventDefault()
              select((index + (event.key === 'ArrowUp' ? -1 : 1) + visible.length) % visible.length)
            } else if (event.key === 'Enter') {
              event.preventDefault()
              list.current?.querySelector<HTMLAnchorElement>('[aria-selected="true"]')?.click()
            }
          }}
        />
        <button aria-label="Close quick find" onClick={dismiss}>
          <X size={21} />
        </button>
      </div>
      <div className="find-categories" role="group" aria-label="Filter results">
        {filters.map((group) => (
          <button key={group} aria-pressed={group === filter} onClick={() => changeFilter(group)}>
            {group}
          </button>
        ))}
      </div>
      <div className="find-results" id={id} ref={list} role="listbox" aria-label="Search results">
        {visible.map(({ name, detail, href, Icon, image }, i) => (
          <a
            key={href}
            href={href}
            id={id + '-' + i}
            role="option"
            tabIndex={-1}
            aria-selected={index === i}
            onClick={dismiss}
          >
            {image ? (
              <img src={image} alt="" />
            ) : (
              <span className="find-symbol">{Icon && <Icon size={20} />}</span>
            )}
            <span>
              <strong>{name}</strong>
              <small>{detail}</small>
            </span>
            {index === i ? <CornerDownLeft size={17} /> : <ArrowUpRight size={17} />}
          </a>
        ))}
      </div>
      {!visible.length && (
        <div className="find-empty">
          <p>No matches {filter === 'All' ? 'found' : 'in ' + filter.toLowerCase()}.</p>
          <button
            onClick={() => {
              setQuery('')
              changeFilter('All')
            }}
          >
            Show everything
          </button>
        </div>
      )}
      <div className="find-foot">
        <span role="status">
          {visible.length} {visible.length === 1 ? 'result' : 'results'}
        </span>
        <span>
          <kbd>↑</kbd>
          <kbd>↓</kbd> Move <kbd>Enter</kbd> Open <kbd>Esc</kbd> {query ? 'Clear' : 'Close'}
        </span>
      </div>
    </dialog>
  )
}
