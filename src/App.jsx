import { useState, useCallback } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import {
  addToHistory, setRememberRolled,
  clearBanned, clearHistory, clearAll,
} from './store/abilitiesSlice'
import './App.css'
import BanPanel from './BanPanel.jsx'
import abilitiesData from './data/abilities.json'
import { DOUBLES_ONLY } from './data/constants.js'
import pokemonLogoImg from './assets/pokemon-logo.svg'

const luxuryBallImg = './luxury-ball.png'

const GENERATIONS = [
  { label: 'Gen III',  value: 'generation-iii' },
  { label: 'Gen IV',   value: 'generation-iv' },
  { label: 'Gen V',    value: 'generation-v' },
  { label: 'Gen VI',   value: 'generation-vi' },
  { label: 'Gen VII',  value: 'generation-vii' },
  { label: 'Gen VIII', value: 'generation-viii' },
  { label: 'Gen IX',   value: 'generation-ix' },
]

const GEN_VERSION_GROUPS = {
  'generation-iii':  ['firered-leafgreen', 'emerald', 'ruby-sapphire'],
  'generation-iv':   ['heartgold-soulsilver', 'platinum', 'diamond-pearl'],
  'generation-v':    ['black-2-white-2', 'black-white'],
  'generation-vi':   ['omega-ruby-alpha-sapphire', 'x-y'],
  'generation-vii':  ['ultra-sun-ultra-moon', 'sun-moon'],
  'generation-viii': ['brilliant-diamond-and-shining-pearl', 'sword-shield'],
  'generation-ix':   ['scarlet-violet'],
}

function resolveEffect(ability, gen) {
  const versionGroups = GEN_VERSION_GROUPS[gen] ?? []
  for (const vg of versionGroups) {
    if (ability.flavorTexts[vg]) return ability.flavorTexts[vg]
  }
  return ability.effect ?? 'No description available.'
}

function fisherYates(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}


function getCumulativePool(gen) {
  const idx = GENERATIONS.findIndex(g => g.value === gen)
  const gens = GENERATIONS.slice(0, idx + 1).map(g => g.value)
  return gens.flatMap(g => abilitiesData.generations[g] ?? [])
}

function pickAbilities(gen, count, excluded, format) {
  const pool = getCumulativePool(gen).filter(n => {
    if (excluded.has(n)) return false
    if (format === 'singles') return !DOUBLES_ONLY.has(n)
    return true
  })
  if (pool.length < count) throw new Error(
    `Only ${pool.length} abilities available in this generation (requested ${count})`
  )
  return fisherYates(pool).slice(0, count).map(name => {
    const a = abilitiesData.abilities[name]
    return { ability: { name, isHidden: a.canBeHidden, effect: resolveEffect(a, gen) } }
  })
}

function AbilityCard({ ability, onReroll }) {
  const [open, setOpen] = useState(false)
  return (
    <div className={`card ${open ? 'card--open' : ''}`} onClick={() => setOpen(o => !o)}>
      <div className="ability-title-row">
        <h3 className="ability-name">{ability.name.replace(/-/g, ' ')}</h3>
      </div>
      <button
        className="reroll-btn"
        onClick={e => { e.stopPropagation(); onReroll() }}
        title="Reroll this ability"
      >
        <svg className="reroll-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg">
          <path d="M3 12a9 9 0 0 1 15-6.7L21 8"/>
          <path d="M21 3v5h-5"/>
          <path d="M21 12a9 9 0 0 1-15 6.7L3 16"/>
          <path d="M3 21v-5h5"/>
        </svg>
      </button>
      {open && <p className="ability-effect">{ability.effect}</p>}
    </div>
  )
}

function LuxuryBall({ size = 56 }) {
  return (
    <img
      src={luxuryBallImg}
      alt="Luxury Ball"
      width={size}
      height={size}
      style={{ imageRendering: 'pixelated' }}
    />
  )
}

export default function App() {
  const dispatch = useDispatch()
  const banned = useSelector(s => s.abilities.banned)
  const history = useSelector(s => s.abilities.history)
  const rememberRolled = useSelector(s => s.abilities.rememberRolled)

  const [results, setResults] = useState([])
  const [count, setCount] = useState(3)
  const [gen, setGen] = useState(GENERATIONS[GENERATIONS.length - 1].value)
  const [format, setFormat] = useState('singles')
  const [error, setError] = useState(null)

  const randomize = useCallback(() => {
    setError(null)
    try {
      const excluded = new Set([...banned, ...(rememberRolled ? history : [])])
      const rolls = pickAbilities(gen, count, excluded, format)
      if (rememberRolled) dispatch(addToHistory(rolls.map(r => r.ability.name)))
      setResults(rolls)
    } catch (e) {
      setError(e.message)
    }
  }, [count, gen, format, banned, rememberRolled, history, dispatch])

  const reroll = useCallback((index) => {
    try {
      const otherNames = results
        .filter((_, i) => i !== index)
        .map(r => r.ability.name)
      const excluded = new Set([...banned, ...(rememberRolled ? history : []), ...otherNames])
      const [result] = pickAbilities(gen, 1, excluded, format)
      if (rememberRolled) dispatch(addToHistory([result.ability.name]))
      setResults(prev => prev.map((r, i) => i === index ? result : r))
    } catch (e) {
      setError(e.message)
    }
  }, [results, banned, rememberRolled, history, gen, format, dispatch])

  return (
    <div className="app">
      <div className="title-block">
        <div className="logo-row">
          <LuxuryBall size={48} />
          <img
            className="pokemon-logo"
            src={pokemonLogoImg}
            alt="Pokemon"
          />
          <LuxuryBall size={48} />
        </div>
        <svg className="subtitle-svg" viewBox="0 0 600 100" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <path id="arc" d="M 10 90 Q 300 10 590 90" />
          </defs>
          <text fontFamily="'Luckiest Guy', cursive" fontSize="56" fill="#f5f5f5"
            style={{filter:'drop-shadow(2px 2px 0 #111) drop-shadow(-1px -1px 0 #111)'}}>
            <textPath href="#arc" startOffset="50%" textAnchor="middle">
              Ability Randomizer
            </textPath>
          </text>
        </svg>
      </div>

      <div className="controls">
        <select
          className="gen-select"
          value={gen}
          onChange={e => setGen(e.target.value)}
        >
          {GENERATIONS.map(g => (
            <option key={g.value} value={g.value}>{g.label}</option>
          ))}
        </select>

        <select
          className="gen-select"
          value={format}
          onChange={e => setFormat(e.target.value)}
        >
          <option value="singles">Singles</option>
          <option value="doubles">Doubles</option>
        </select>

        <label className="count-label">
          Roll
          <input
            className="count-input"
            type="number"
            min={1}
            max={20}
            value={count}
            onChange={e => setCount(Math.max(1, Math.min(20, Number(e.target.value))))}
          />
          {count === 1 ? 'ability' : 'abilities'}
        </label>

        <button className="roll-btn" onClick={randomize}>
          Roll
        </button>
      </div>

      <div className="memory-row">
        <label className="toggle-label">
          <input
            type="checkbox"
            className="toggle-input"
            checked={rememberRolled}
            onChange={e => dispatch(setRememberRolled(e.target.checked))}
          />
          <span className="toggle-track">
            <span className="toggle-thumb" />
          </span>
          Remember rolled abilities
          {rememberRolled && history.length > 0 && (
            <span className="history-count">{history.length}</span>
          )}
        </label>
      </div>

      {rememberRolled && <div className="clear-row">
        <span className="clear-row-label">Clear:</span>
        <button className="clear-action-btn" onClick={() => dispatch(clearBanned())}>
          Banned {banned.length > 0 && `(${banned.length})`}
        </button>
        <button className="clear-action-btn" onClick={() => dispatch(clearHistory())}>
          History {history.length > 0 && `(${history.length})`}
        </button>
        <button className="clear-action-btn clear-action-btn--both" onClick={() => dispatch(clearAll())}>
          Both
        </button>
      </div>}

      <BanPanel format={format} />

      {error && <p className="error">{error}</p>}

      {results.length === 0 && !error && (
        <p className="hint">Press Roll to discover random Pokemon abilities!</p>
      )}

      {results.length > 0 && (
        <div className="results" style={{'--cols': Math.min(results.length, 4)}}>
          {results.map(({ ability }, i) => (
            <AbilityCard
              key={ability.name}
              ability={ability}
              onReroll={() => reroll(i)}
            />
          ))}
        </div>
      )}

      <footer className="footnote">
        <p>Design by Vixzaill</p>
        <p className="disclaimer">Pokémon and all related names, characters, and imagery are trademarks of Nintendo, Game Freak, and The Pokémon Company. This is a fan-made tool, not affiliated with or endorsed by Nintendo, Game Freak, or The Pokémon Company.</p>
      </footer>
    </div>
  )
}
