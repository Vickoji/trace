// Empty fields render as unavailable, never as fake links.
export const profile = {
  name: 'Vickoji',
  github: 'https://github.com/Vickoji',
  email: '',
  linkedin: '',
  resume: '',
  about: [
    'I’m a Computer Science Engineering student curious about what happens between a click and a response.',
    'When a problem feels too big, I sketch the smallest part I can test. Then I build it, break it, and try to explain why.',
    'I want to make software that gives people time back, even if it’s only a few seconds at a time.',
  ],
}

const portfolio = profile.github + '/trace/blob/main/'
const thinkTrace = profile.github + '/Thinktrace/blob/main/'
const github = 'https://github.com/'

// The code link shows an actual use in a project. Each license belongs to
// the named upstream project or document, independent of its use here.
export type Resource = {
  name: string
  source: string
  guide: string
  license: string
  terms: string
  detail: string
  material?: string
}

function font(name: string, source: string, detail: string): Resource {
  return {
    name,
    source: portfolio + source,
    detail,
    material: 'Font',
    guide: 'https://fonts.google.com/specimen/' + name.replaceAll(' ', '+'),
    license:
      github + 'google/fonts/blob/main/ofl/' + name.toLowerCase().replaceAll(' ', '') + '/OFL.txt',
    terms: 'SIL Open Font License 1.1',
  }
}

export const skills: { name: string; items: Resource[]; example: string }[] = [
  {
    name: 'Programming Languages',
    items: [
      {
        name: 'TypeScript',
        source: portfolio + 'src/profile.ts',
        guide: 'https://www.typescriptlang.org/docs/handbook/intro.html',
        license: github + 'microsoft/TypeScript/blob/main/LICENSE.txt',
        terms: 'Apache 2.0',
        detail: 'TypeScript Handbook · Types for the project list',
      },
      {
        name: 'Python',
        source: thinkTrace + 'analysis/reasoning.ipynb',
        guide: 'https://docs.python.org/3/tutorial/',
        license: github + 'python/cpython/blob/main/LICENSE',
        terms: 'PSF license and notices',
        detail: 'Python tutorial · Reasoning data in ThinkTrace',
      },
    ],
    example:
      'TypeScript defines the projects on this page. ThinkTrace uses Python to analyze reasoning data.',
  },
  {
    name: 'Frontend Development',
    items: [
      {
        name: 'React',
        source: portfolio + 'src/Projects.tsx',
        guide: 'https://react.dev/learn',
        license: github + 'react/react/blob/main/LICENSE',
        terms: 'MIT',
        detail: 'Learn React · Gallery controls and project details',
      },
      {
        name: 'Next.js',
        source: thinkTrace + 'app/page.tsx',
        guide: 'https://nextjs.org/docs/app/getting-started',
        license: github + 'vercel/next.js/blob/canary/license.md',
        terms: 'MIT',
        detail: 'App Router guide · ThinkTrace study guide',
      },
      {
        name: 'Tailwind CSS',
        source: portfolio + 'src/Hero.tsx',
        guide: 'https://tailwindcss.com/docs/styling-with-utility-classes',
        license: github + 'tailwindlabs/tailwindcss/blob/main/LICENSE',
        terms: 'MIT',
        detail: 'Utility classes · Layout of the navigation bar',
      },
      {
        name: 'Motion',
        source: portfolio + 'src/Hero.tsx',
        guide: 'https://motion.dev/docs/react',
        license: github + 'motiondivision/motion/blob/main/LICENSE.md',
        terms: 'MIT',
        detail: 'Motion for React · Opening the mobile menu',
      },
    ],
    example:
      'React keeps the gallery in sync with your scroll. Next.js powers the ThinkTrace study guide.',
  },
  {
    name: 'Backend Development',
    items: [
      {
        name: 'Supabase Auth',
        source: thinkTrace + 'app/auth/actions.ts',
        guide: 'https://supabase.com/docs/guides/auth/auth-email-passwordless',
        license: github + 'supabase/auth/blob/master/LICENSE',
        terms: 'MIT · Auth server',
        detail: 'Passwordless email guide · One-time sign-in codes',
      },
    ],
    example: 'ThinkTrace uses email sign-in codes to give each person a private practice space.',
  },
  {
    name: 'Databases',
    items: [
      {
        name: 'SQL',
        source: thinkTrace + 'supabase/migrations/20261121000100_practice.sql',
        guide: 'https://www.postgresql.org/docs/current/tutorial-sql.html',
        license: github + 'postgres/postgres/blob/master/COPYRIGHT',
        terms: 'PostgreSQL License · database engine',
        detail: 'PostgreSQL tutorial · ThinkTrace practice tables',
      },
      {
        name: 'Supabase',
        source: thinkTrace + 'app/workspace/lab/actions.ts',
        guide: 'https://supabase.com/docs/reference/javascript/introduction',
        license: github + 'supabase/supabase-js/blob/master/LICENSE',
        terms: 'MIT · JavaScript client',
        detail: 'Supabase JavaScript reference · Saving answers',
      },
    ],
    example: 'ThinkTrace stores answers and confidence ratings so people can revisit their reasoning.',
  },
  {
    name: 'Tools and Technologies',
    items: [
      {
        name: 'GSAP',
        source: portfolio + 'src/motion.ts',
        guide: 'https://gsap.com/docs/v3/Plugins/ScrollTrigger/',
        license: 'https://gsap.com/standard-license',
        terms: 'GSAP Standard License',
        detail: 'ScrollTrigger guide · Movement in the illustrations',
      },
      {
        name: 'Web Audio',
        source: portfolio + 'src/useAmbience.ts',
        guide: 'https://www.w3.org/TR/webaudio/',
        material: 'Spec',
        license: github + 'WebAudio/web-audio-api/blob/main/LICENSE.md',
        terms: 'W3C Software and Document License · specification',
        detail: 'Web Audio API · Synthesizing birdsong and wind',
      },
      {
        name: 'Lenis',
        source: portfolio + 'src/motion.ts',
        guide: github + 'darkroomengineering/lenis#setup',
        license: github + 'darkroomengineering/lenis/blob/main/LICENSE',
        terms: 'MIT',
        detail: 'Lenis setup · Smooth scrolling between chapters',
      },
      {
        name: 'Vite',
        source: portfolio + 'vite.config.ts',
        guide: 'https://vite.dev/guide/',
        license: github + 'vitejs/vite/blob/main/LICENSE',
        terms: 'MIT · Vite core',
        detail: 'Getting started · Building the site and Starfall',
      },
    ],
    example:
      'GSAP moves the scenes as you scroll. Web Audio creates the breeze and birdsong in your browser.',
  },
  {
    name: 'Problem Solving',
    items: [
      {
        name: 'Testing',
        source: portfolio + 'tests/portfolio.spec.ts',
        guide: 'https://playwright.dev/docs/intro',
        license: github + 'microsoft/playwright/blob/main/LICENSE',
        terms: 'Apache 2.0 · Playwright',
        detail: 'Playwright guide · Testing touch and keyboard controls',
      },
      {
        name: 'Accessibility',
        source: portfolio + 'src/preference.ts',
        guide: 'https://www.w3.org/WAI/WCAG22/Techniques/client-side-script/SCR40',
        license: github + 'w3c/wcag/blob/main/LICENSE.md',
        terms: 'W3C Document License · WCAG text',
        detail: 'WCAG technique SCR40 · Respecting reduced motion',
      },
    ],
    example:
      'Playwright tests keyboard and touch controls. The site adapts to your reduced motion setting.',
  },
  {
    name: 'Web Graphics',
    items: [
      {
        name: 'Canvas',
        source: portfolio + 'src/PaletteStudio.tsx',
        guide: 'https://html.spec.whatwg.org/multipage/canvas.html#pixel-manipulation',
        material: 'Spec',
        license: github + 'whatwg/html/blob/main/LICENSE',
        terms: 'CC BY 4.0 · HTML text, BSD 3-Clause for source excerpts',
        detail: 'Canvas pixel data · Reading colors from illustrations',
      },
      {
        name: 'SVG',
        source: portfolio + 'src/RouteMap.tsx',
        guide: 'https://www.w3.org/TR/SVG2/paths.html',
        material: 'Spec',
        license: github + 'w3c/svgwg/blob/main/LICENSE.md',
        terms: 'W3C Document License · SVG specification',
        detail: 'SVG paths · Drawing the valley route map',
      },
      {
        name: 'CSS Color',
        source: portfolio + 'src/chapters.css',
        guide: 'https://www.w3.org/TR/css-color-5/#color-mix',
        material: 'Spec',
        license: github + 'w3c/csswg-drafts/blob/main/LICENSE.md',
        terms: 'W3C Software and Document License · CSS drafts',
        detail: 'Mixing colors · Fading the page from cream to sky blue',
      },
    ],
    example: 'SVG draws the route map. Canvas reads the color of each pixel in Palette studio.',
  },
  {
    name: 'Fonts & Icons',
    items: [
      font('DM Sans', 'src/base.css', 'DM Sans · Navigation, headings and body text'),
      font('Caveat', 'src/Postcard.tsx', 'Caveat · Handwritten greetings on the postcards'),
      font('Fraunces', 'src/sky/sky.css', 'Fraunces · The Starfall wordmark'),
      {
        name: 'Lucide',
        source: portfolio + 'src/Chapters.tsx',
        guide: 'https://lucide.dev/icons/',
        material: 'Icons',
        license: github + 'lucide-icons/lucide/blob/main/LICENSE',
        terms: 'ISC and MIT · includes Feather icons',
        detail: 'Lucide icon library · Symbols around the orbit',
      },
    ],
    example: 'Lucide supplies these icons. Print a souvenir with any of the three fonts.',
  },
]

export type Project = {
  id: string
  image: string
  alt: string
  name?: string
  description?: string
  contribution?: string
  features?: string[]
  technologies?: string[]
  github?: string
  demo?: string
}

export const projects: Project[] = [
  {
    id: 'thinktrace',
    name: 'ThinkTrace',
    image: './images/cloud.webp',
    alt: 'An illustrated vintage computer floating between clouds',
    description:
      'How does asking AI for help change the way we reason? ThinkTrace is a research platform in development with a public study guide and a private practice lab.',
    technologies: ['Next.js', 'React', 'TypeScript', 'Supabase'],
    features: ['Seven practice tasks', 'Confidence ratings', 'Answer explanations', 'Saved responses'],
    github: 'https://github.com/Vickoji/Thinktrace',
  },
  {
    id: 'portfolio',
    name: 'This portfolio',
    image: './images/tape.webp',
    alt: 'A floating orange cassette player and headphones',
    description:
      'An illustrated walk through my work, from a sunlit hillside to a valley after dark. The soundtrack is synthesized in your browser as you explore.',
    technologies: ['React', 'TypeScript', 'GSAP', 'Web Audio'],
    contribution: 'I outlined the story and how scrolling, sound and motion should work together.',
    features: [
      'Scroll-driven gallery',
      'Interactive illustrations',
      'Ambient sound',
      'Reduced-motion mode',
    ],
    github: 'https://github.com/Vickoji/trace',
  },
  {
    id: 'starfall',
    name: 'Starfall',
    image: './images/starfall.webp',
    alt: 'A black cat in a gold scarf watches the night sky beside a mountain observatory',
    description:
      'Catch falling stars with a paper plane, then turn your flight path into a constellation you can play. Higher stars play higher notes.',
    technologies: ['React', 'TypeScript', 'Canvas', 'Web Audio'],
    features: ['30-second flights', 'Constellation editor', 'Shareable melodies', 'PNG export'],
    github: 'https://github.com/Vickoji/trace/tree/main/src/sky',
    demo: './sky/',
  },
]

export const journey = [
  {
    label: 'Now',
    title: 'Studying computer science',
    text: 'I’m studying Computer Science Engineering. My favorite questions start with something familiar, like how a browser turns a file into a page.',
  },
  {
    label: 'Alongside my studies',
    title: 'Learning by building',
    text: 'As a developer, I use small experiments to connect what I learn in class with the way people actually use software.',
  },
  {
    label: 'Next',
    title: 'Building with others',
    text: 'I’d love to work with people who approach a problem differently from me and build something useful together.',
  },
]
