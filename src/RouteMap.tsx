import { Shuffle } from 'lucide-react'
import './route-map.css'

const destinations = [
  ['About', 13, 39],
  ['Skills', 37, 31],
  ['Projects', 62, 39],
  ['Lab', 87, 32],
  ['Journey', 81, 74],
  ['Play', 48, 71],
  ['Contact', 16, 78],
] as const

const activities = ['trail', 'loop', 'print', 'ticket', 'pairs', 'puzzle', 'postcard', 'palette']
let previous: string | undefined

export default function RouteMap({ dismiss }: { dismiss: () => void }) {
  function surprise() {
    const options = activities.filter((id) => id !== previous)
    const choice = options[Math.floor(Math.random() * options.length)]
    previous = choice
    dismiss()
    location.hash = choice
  }

  return (
    <>
      <nav aria-label="Valley route" className="valley">
        <Valley />
        {destinations.map(([stop, x, y]) => (
          <a
            key={stop}
            href={'#' + stop.toLowerCase()}
            onClick={dismiss}
            style={{ left: x + '%', top: y + '%' }}
          >
            <Landmark name={stop} />
            <span>{stop}</span>
          </a>
        ))}
      </nav>
      <div className="map-footer">
        <p>Pick a stop or try a random activity.</p>
        <button className="pill" onClick={surprise}>
          <Shuffle />
          Surprise me
        </button>
      </div>
    </>
  )
}
// The labels stay in HTML so the stops stay readable on the smallest phones.
// Each landmark has its own viewBox to preserve the proportions of the artwork.
const forest = (
  <g fill="#1f795f" stroke="#15494b">
    <path d="M20 83V62m-13 7 9-17H9l11-22 10 22h-6l10 17Z" />
    <path fill="#60ac6a" d="M113 80V62m-16 7 11-17h-8l14-26 11 26h-6l9 17Z" />
  </g>
)
const scenes = {
  About: (
    <>
      {forest}
      <path fill="#995434" d="M81 34V11h12v28" />
      <path fill="#fff5d1" d="M32 44 57 20l50 24v35H32Z" />
      <path fill="#e45332" d="M24 47 53 15h37l25 32H79L54 23 33 47Z" />
      <path fill="#ffbd69" d="M76 47h31v32H76z" />
      <path fill="#425b61" d="M43 79V61a9 9 0 0 1 18 0v18Z" />
      <path fill="#fff6b4" d="M86 54h12v14H86z" />
      <circle cx="54" cy="40" r="4.5" fill="#69c4c5" />
    </>
  ),
  Skills: (
    <>
      {forest}
      <path fill="#ffd15a" d="M46 81 56 29h28l9 52Z" />
      <path fill="#d45131" d="M46 32 70 12l22 20Z" />
      <path fill="#174557" d="M62 81V68a7 7 0 0 1 14 0v13" />
      <g className="blades" fill="#fff9d9" transform="rotate(-20 70 36)">
        {[0, 90, 180, 270].map((angle) => (
          <path key={angle} transform={'rotate(' + angle + ' 70 36)'} d="M70 36V0h10v23H70" />
        ))}
      </g>
      <circle cx="70" cy="36" r="5" fill="#ca5038" />
    </>
  ),
  Projects: (
    <>
      <g transform="rotate(-6 70 50)">
        <rect x="28" y="9" width="86" height="62" rx="10" fill="#d59955" />
        <rect x="28" y="9" width="77" height="62" rx="10" fill="#fff6c9" />
        <rect x="36" y="16" width="60" height="44" rx="8" fill="#215064" />
        <path stroke="#96efca" strokeWidth="5" d="M56 28v5m20-5v5M55 43q10 13 22 0" />
        <path d="M51 71v7h-9v5h53v-5h-9v-7" fill="#f0b064" />
        <path d="M84 65h10" />
      </g>
      <path fill="#ffd54d" d="m112 8 4 12 13 4-13 4-4 12-4-12-12-4 12-4Z" />
    </>
  ),
  Lab: (
    <>
      <path fill="#fae5a5" d="M31 50h77v30H31Z" />
      <path fill="#e95637" d="M26 51a44 44 0 0 1 88 0Z" />
      <path fill="#ff9772" d="M47 51Q47-15 69 20V51Z" />
      <path fill="#295075" d="M53 51V35l29 16Z" />
      <path fill="#f9f0c6" d="M58 34 99 8l10 17-42 22Z" />
      <path fill="#4487ae" d="m86 10 20-9 14 23-20 10Z" />
      <path fill="#35647a" d="M55 80V69a9 9 0 0 1 18 0v11M34 59h10v10H34zM87 59h10v10H87z" />
      <path d="M23 52h94" strokeWidth="6" />
    </>
  ),
  Journey: (
    <>
      <path strokeWidth="5" d="M3 79h132" />
      <path fill="#24475a" d="M13 63h110v12H13Z" />
      <path fill="#fffae6" d="M8 22h97q10 0 15 12l11 23v10H8Z" />
      <path fill="#e6532e" d="M8 20h99q6 0 12 10H8ZM8 49h118l5 11H8Z" />
      {[15, 37, 59, 81].map((x) => (
        <rect x={x} key={x} y="34" width="15" height="11" fill="#53aebc" />
      ))}
      <path d="M102 33h16l6 12h-22Z" fill="#295471" />
      <path fill="#fff4b4" d="M117 54h9" stroke="#fff4b4" strokeWidth="4" />
      <path d="M51 19 68 5h19L71 19" />
    </>
  ),
  Play: (
    <>
      <path fill="#ffedba" d="M13 80q28-28 51-8 21-22 61 8Z" />
      <path fill="#fff8dc" d="M44 80 53 26h26l10 54Z" />
      <path fill="#ed5934" d="m50 45 32-10 3 15-38 10Z" />
      <path fill="#ffd555" d="M53 11h26v16H53Z" />
      <path fill="#e95534" d="M46 11 66 1l20 10Z" />
      <path d="M46 27h41M66 11v16m0 38v12" strokeWidth="5" />
      <path fill="#fcfcf1" d="m87 45 45-20-13 29-11-5-5 9-2-11Z" />
      <path d="m101 47 29-21-22 23" />
    </>
  ),
  Contact: (
    <>
      {forest}
      <path fill="#b47045" d="M61 37h11v46H61Z" />
      <g transform="rotate(7 70 45)">
        <rect x="27" y="15" width="86" height="54" rx="5" fill="#fff7db" />
        <path d="m29 68 33-27h18l31 27" />
        <path d="m29 17 41 32 41-32" fill="#ffdf95" />
        <circle cx="70" cy="46" r="10" fill="#e65331" />
        <path d="m66 45 4 4 5-6" stroke="#fff6da" strokeWidth="3.5" />
      </g>
    </>
  ),
}
function Landmark({ name }: { name: (typeof destinations)[number][0] }) {
  return (
    <svg
      viewBox="0 -4 140 98"
      aria-hidden="true"
      fill="none"
      stroke="#14384a"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <ellipse cx="70" cy="80" rx="61" ry="8" stroke="none" fill="#193c4f" fillOpacity=".22" />
      {scenes[name]}
    </svg>
  )
}

function Valley() {
  const track =
    'M-24 218Q-12 176 104 187C219 209 198 110 296 149S418 223 496 187 600 117 696 154C771 173 801 320 648 355 527 383 539 295 384 341 289 370 252 325 128 374Q26 405 -12 368'
  return (
    <svg className="valley-art" viewBox="0 0 800 480" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="map-sky" x2="0" y2="1">
          <stop stopColor="#80d3fa" />
          <stop offset="1" stopColor="#f6efe1" />
        </linearGradient>
        <linearGradient id="map-sea" x2="0" y2="1">
          <stop stopColor="#a1ecde" />
          <stop offset=".7" stopColor="#61c8d9" />
          <stop offset="1" stopColor="#4eb3d0" />
        </linearGradient>
        <g id="pine">
          <path fill="#286c5e" d="M-2 0v-8h-13l11-17h-7L0-48l11 23H5l10 17H2v8Z" />
          <path fill="#498e59" d="M-15-8l11-17h-7L0-48V-8Z" />
        </g>
        <path
          id="cloud-bank"
          fill="#fffdf0"
          d="M0 0q5-11 24-10C25-34 61-43 73-18q24-5 29 10 15-1 20 8Z"
        />
        <pattern id="grass" width="132" height="72" patternUnits="userSpaceOnUse">
          <path
            d="m18 16-5-6m7 5 3-6M95 49l-4-6m7 5 4-7"
            stroke="#56884d"
            strokeOpacity=".61"
            strokeWidth="2"
          />
          <circle fill="#fff3ac" cx="2" cy="44" r="2.5" />
          <circle fill="white" cx="79" cy="2" r="2.6" />
          <circle fill="#f68c3f" cx="9" cy="52" r="3.5" />
        </pattern>
        <pattern id="waves" width="150" height="38" patternUnits="userSpaceOnUse">
          <path
            d="M92 26h27M40 15h19m-45 2h8m108 5h5"
            stroke="#fff"
            strokeWidth="3"
            strokeLinecap="round"
            opacity=".7"
          />
        </pattern>
      </defs>
      <path fill="url(#map-sky)" d="M0 0h800v200H0Z" />
      <g className="map-stars">
        {Array.from({ length: 50 }, (_, i) => (
          <circle
            key={i}
            cx={(31 + i * 113) % 800}
            cy={(i * 9 * i + 5) % 85}
            r={(i % 3) + 0.7}
            fill="#ffedae"
          />
        ))}
      </g>
      <circle className="map-sun" cx="402" cy="58" r="38" fill="#ffdd78" />
      <path
        className="map-stars map-sun"
        fill="#fff4b9"
        d="M401 19a38 38 0 1 0 38 45A33 33 0 0 1 401 19Z"
      />
      <use href="#cloud-bank" x="-15" y="51" />
      <use href="#cloud-bank" x="344" y="83" />
      <use href="#cloud-bank" x="565" y="42" />
      <g className="map-terrain">
        <path
          fill="#81b4ca"
          d="m0 113 50-43 45 35 50-29 61 29 69-46 59 41 43-29 65 32 100-55 60 41 102-42 96 36v77H0Z"
        />
        <path
          fill="#438ba9"
          d="m-15 102 60-57 77 83 84-101 87 99 80-36 78 37 103-59 35 18 40-35 68 85 72-114 57 67v100H0Z"
        />
        <path
          fill="#60a0b9"
          d="m122 128 84-101 1 32-39 74ZM550 118l79-67-28 86ZM697 136l72-114-14 99Z"
        />
        <path
          fill="#f5faf0"
          d="m170 70 36-43 41 46-29-10-11 13-15-13ZM597 79l32-28 27 34-26-13-13 13ZM739 69l30-47 22 36-19-7-8 12-9-9Z"
        />
        <path fill="#529a67" d="M0 101q84-21 191 13T389 110q51-37 139-4t153 6q68-40 119-23v361H0Z" />
        <path fill="#aed46e" d="M0 164Q160 90 312 127t262 2q126-41 226 2v314H0Z" />
        <path fill="#ffda74" d="M0 201q128-41 231 11L134 279 0 246Z" />
        <path
          fill="none"
          stroke="#d89f54"
          strokeWidth="5"
          opacity=".6"
          d="m5 217 62 32m-27-46 62 36m-16-44 47 25m-11-33 50 25"
        />
        <path fill="#87bd64" d="M0 291q107-60 197-18 60-90 221-53 69 29 151-1 127-60 231 2v216H0Z" />
        <path fill="#bada72" d="M0 308q100-72 230-23t241 20q135-72 329-36v134H0Z" />
        <path fill="url(#grass)" d="M0 166q240-80 475-19t325-11v321H0Z" />
        <path
          fill="#ffe69d"
          d="M0 398q84 29 153 11c75-22 138 8 201-19s134 28 203 16q33-3 103-13t140-27v114H0Z"
        />
        <path
          fill="url(#map-sea)"
          stroke="#fff6d8"
          strokeWidth="6"
          d="M-8 407q107 35 169 13c74-23 147 12 202-17s137 31 203 14 180-16 247-43V489H-8Z"
        />
        <path fill="url(#waves)" d="M0 416q110 29 193 4t188-7 171 12 248-30v85H0Z" />
        <path fill="none" stroke="#457967" strokeWidth="5" d="M600 357v51m20-47v45m47-59v53m16-56v52" />
        <path d={track} stroke="#fff4cf" strokeWidth="19" fill="none" />
        <path
          d={track}
          stroke="#a55739"
          strokeLinecap="round"
          strokeDasharray="9 10"
          strokeWidth="4"
          fill="none"
        />
        {[
          [23, 157],
          [59, 132],
          [172, 164],
          [205, 134],
          [399, 176],
          [424, 156],
          [460, 128],
          [534, 142],
          [605, 180],
          [786, 157],
          [23, 298],
          [45, 290],
          [80, 280],
          [245, 320],
          [272, 292],
          [310, 306],
          [453, 257],
          [496, 272],
          [527, 252],
          [705, 240],
          [790, 368],
          [746, 381],
        ].map(([x, y], i) => (
          <use
            key={i}
            href="#pine"
            transform={'translate(' + x + ' ' + y + ') scale(' + (0.53 + 0.13 * (i % 5)) + ')'}
          />
        ))}
        <g fill="none" stroke="#29526a" strokeWidth="3" strokeLinecap="round">
          <path d="M121 44q8-1 12 6 4-7 11-8m5-19q7-2 11 5 3-7 10-7M476 38q8-1 12 6 4-7 11-8" />
        </g>
      </g>
      <g transform="translate(521 449)">
        <path fill="#fffbdd" d="M-22-4 0-35V-4Z" />
        <path fill="#e55f3d" d="M5-27 20-4H5Z" />
        <path d="M-27 0H26L16 9H-17Z" fill="#215870" />
      </g>
    </svg>
  )
}
