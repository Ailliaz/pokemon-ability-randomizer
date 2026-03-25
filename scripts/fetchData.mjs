/**
 * Run once to fetch all ability data from PokeAPI and save locally.
 * Usage: node scripts/fetchData.mjs
 */

import { writeFileSync, mkdirSync } from 'fs'

const GEN_VERSION_GROUPS = {
  'generation-iii':  ['firered-leafgreen', 'emerald', 'ruby-sapphire'],
  'generation-iv':   ['heartgold-soulsilver', 'platinum', 'diamond-pearl'],
  'generation-v':    ['black-2-white-2', 'black-white'],
  'generation-vi':   ['omega-ruby-alpha-sapphire', 'x-y'],
  'generation-vii':  ['ultra-sun-ultra-moon', 'sun-moon'],
  'generation-viii': ['brilliant-diamond-and-shining-pearl', 'sword-shield'],
  'generation-ix':   ['scarlet-violet'],
}

async function fetchWithRetry(url, retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url)
      if (res.ok) return res.json()
    } catch {}
    await new Promise(r => setTimeout(r, 500 * (i + 1)))
  }
  throw new Error(`Failed to fetch ${url}`)
}

async function main() {
  console.log('Fetching ability list...')
  const listData = await fetchWithRetry('https://pokeapi.co/api/v2/ability?limit=10000')
  const abilityList = listData.results
  console.log(`Found ${abilityList.length} abilities. Fetching details...`)

  const abilities = {}
  const generations = Object.fromEntries(Object.keys(GEN_VERSION_GROUPS).map(g => [g, []]))

  for (let i = 0; i < abilityList.length; i++) {
    const { name, url } = abilityList[i]
    process.stdout.write(`\r${i + 1}/${abilityList.length} — ${name}              `)

    const data = await fetchWithRetry(url)

    if (!data.pokemon?.length) continue

    const gen = data.generation?.name
    const englishEffect = data.effect_entries.find(e => e.language.name === 'en')

    const flavorTexts = {}
    for (const entry of data.flavor_text_entries) {
      if (entry.language.name === 'en') {
        flavorTexts[entry.version_group.name] = entry.flavor_text.replace(/[\n\f]/g, ' ')
      }
    }

    abilities[name] = {
      name,
      generation: gen ?? null,
      effect: englishEffect?.short_effect ?? null,
      flavorTexts,
      canBeHidden: data.pokemon.some(p => p.is_hidden),
    }

    if (gen && generations[gen] !== undefined) {
      generations[gen].push(name)
    }

    await new Promise(r => setTimeout(r, 40))
  }

  console.log('\nSaving...')
  mkdirSync('src/data', { recursive: true })
  writeFileSync('src/data/abilities.json', JSON.stringify({ abilities, generations }))
  console.log(`Done! ${Object.keys(abilities).length} abilities saved to src/data/abilities.json`)
}

main().catch(e => { console.error(e); process.exit(1) })
