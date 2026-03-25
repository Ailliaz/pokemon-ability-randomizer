import { useState, useMemo } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { toggleBan, clearBanned } from './store/abilitiesSlice'
import abilitiesData from './data/abilities.json'
import { DOUBLES_ONLY } from './data/constants.js'
import './BanPanel.css'

const ALL_ABILITIES = Object.keys(abilitiesData.abilities).sort()

export default function BanPanel({ format }) {
  const dispatch = useDispatch()
  const banned = useSelector(s => s.abilities.banned)
  const bannedSet = useMemo(() => new Set(banned), [banned])

  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase().replace(/\s+/g, '-')
    const byFormat = format === 'singles'
      ? ALL_ABILITIES.filter(n => !DOUBLES_ONLY.has(n))
      : ALL_ABILITIES
    return q ? byFormat.filter(name => name.includes(q)) : byFormat
  }, [search, format])

  return (
    <div className="ban-panel">
      <div className="ban-panel-header" onClick={() => setOpen(o => !o)}>
        <span className="ban-panel-title">
          Ban list
          {banned.length > 0 && (
            <span className="ban-count">{banned.length}</span>
          )}
        </span>
        <span className="ban-panel-chevron">{open ? '▲' : '▼'}</span>
      </div>

      {open && (
        <div className="ban-panel-body">
          <div className="ban-panel-toolbar">
            <input
              className="ban-search"
              type="text"
              placeholder="Search abilities…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              autoFocus
            />
            {banned.length > 0 && (
              <button className="clear-btn" onClick={() => dispatch(clearBanned())}>
                Clear all
              </button>
            )}
          </div>

          <div className="ban-grid">
            {filtered.map(name => (
              <button
                key={name}
                className={`ban-chip ${bannedSet.has(name) ? 'ban-chip--banned' : ''}`}
                onClick={() => dispatch(toggleBan(name))}
              >
                {name.replace(/-/g, ' ')}
              </button>
            ))}
            {filtered.length === 0 && (
              <p className="ban-hint">No abilities match.</p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
