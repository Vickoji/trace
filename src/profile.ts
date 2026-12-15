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

export const skills: { name: string; items: string[] }[] = [
  { name: 'Programming Languages', items: [] },
  { name: 'Frontend Development', items: [] },
  { name: 'Backend Development', items: [] },
  { name: 'Databases', items: [] },
  { name: 'Tools and Technologies', items: [] },
  { name: 'Problem Solving', items: [] },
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
