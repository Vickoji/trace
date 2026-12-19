import { createRoot } from 'react-dom/client'
import { ArrowLeft, ArrowUpRight, CodeXml, Download } from 'lucide-react'
import { Sun } from '../Design'
import { profile, projects } from '../profile'
import './overview.css'

function Overview() {
  return (
    <>
      <nav aria-label="Portfolio">
        <a href="../#about">
          <ArrowLeft /> Full portfolio
        </a>
        <a href="../vickoji-portfolio.pdf" download>
          <Download /> Save PDF
        </a>
      </nav>
      <main>
        <header>
          <img src="../images/meadow.webp" alt="" />
          <p>
            <Sun /> Developer portfolio
          </p>
          <h1>{profile.name}.</h1>
          <p>Computer Science Engineering student</p>
        </header>
        <div className="work">
          <section aria-labelledby="selected">
            <div className="headline">
              <h2 id="selected">
                Selected <em>work.</em>
              </h2>
              <a href="../#resources">
                Project toolkit <ArrowUpRight />
              </a>
            </div>
            {projects.map((project) => (
              <article key={project.id}>
                <img src={'.' + project.image} alt="" />
                <div>
                  <div className="headline">
                    <h3>
                      <a href={'../#project/' + project.id}>
                        {project.id === 'portfolio' ? 'Interactive portfolio' : project.name}
                        <ArrowUpRight />
                      </a>
                    </h3>
                    {project.github && (
                      <a href={project.github} aria-label={project.name + ' source code on GitHub'}>
                        <CodeXml /> Code
                      </a>
                    )}
                  </div>
                  <p>{project.description}</p>
                  <ul aria-label={project.name + ' technologies'}>
                    {project.technologies?.map((tool) => (
                      <li key={tool}>
                        <a href={'../#resources/' + encodeURIComponent(tool)}>{tool}</a>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </section>
          <section className="method" aria-labelledby="process">
            <h2 id="process">How I work</h2>
            <p>{profile.about[1]}</p>
            <a href="../#notes">
              Read field notes <ArrowUpRight />
            </a>
          </section>
          <footer>
            <a href={profile.github}>
              {profile.github.replace('https://', '')} <ArrowUpRight />
            </a>
            <a href="../">
              vickoji.github.io/trace <ArrowUpRight />
            </a>
          </footer>
        </div>
      </main>
    </>
  )
}
createRoot(document.getElementById('root')!).render(<Overview />)
