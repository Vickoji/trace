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

// Link to the implementation behind each example.
export const skills = [
  {
    name: 'Programming Languages',
    items: [
      { name: 'TypeScript', source: portfolio + 'src/profile.ts' },
      { name: 'Python', source: thinkTrace + 'analysis/reasoning.ipynb' },
    ],
    example:
      'TypeScript defines each project on this page. ThinkTrace uses Python to analyze reasoning data.',
  },
  {
    name: 'Frontend Development',
    items: [
      { name: 'React', source: portfolio + 'src/Projects.tsx' },
      { name: 'Next.js', source: thinkTrace + 'app/page.tsx' },
    ],
    example:
      'React keeps the gallery in sync with your scroll. Next.js powers the ThinkTrace study guide.',
  },
  {
    name: 'Backend Development',
    items: [{ name: 'Supabase Auth', source: thinkTrace + 'app/auth/actions.ts' }],
    example: 'ThinkTrace uses email sign-in codes to give each person a private practice space.',
  },
  {
    name: 'Databases',
    items: [
      { name: 'SQL', source: thinkTrace + 'supabase/migrations/20261121000100_practice.sql' },
      { name: 'Supabase', source: thinkTrace + 'app/workspace/lab/actions.ts' },
    ],
    example: 'ThinkTrace stores answers and confidence ratings so people can revisit their reasoning.',
  },
  {
    name: 'Tools and Technologies',
    items: [
      { name: 'GSAP', source: portfolio + 'src/motion.ts' },
      { name: 'Web Audio', source: portfolio + 'src/useAmbience.ts' },
    ],
    example:
      'GSAP moves the scenes as you scroll. Web Audio creates the breeze and birdsong in your browser.',
  },
  {
    name: 'Problem Solving',
    items: [
      { name: 'Testing', source: portfolio + 'tests/portfolio.spec.ts' },
      { name: 'Accessibility', source: portfolio + 'src/preference.ts' },
    ],
    example:
      'Playwright tests keyboard and touch controls. The site adapts to your reduced motion setting.',
  },
]

export type Project = {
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
