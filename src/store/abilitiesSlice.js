import { createSlice } from '@reduxjs/toolkit'

function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key) ?? JSON.stringify(fallback)) }
  catch { return fallback }
}

const abilitiesSlice = createSlice({
  name: 'abilities',
  initialState: {
    banned: load('banned-abilities', []),
    history: load('rolled-history', []),
    rememberRolled: load('remember-rolled', false),
  },
  reducers: {
    toggleBan(state, { payload }) {
      const i = state.banned.indexOf(payload)
      if (i >= 0) state.banned.splice(i, 1)
      else state.banned = [...state.banned, payload].sort()
    },
    addToHistory(state, { payload }) {
      state.history = [...new Set([...state.history, ...payload])].sort()
    },
    setRememberRolled(state, { payload }) {
      state.rememberRolled = payload
    },
    clearBanned(state) { state.banned = [] },
    clearHistory(state) { state.history = [] },
    clearAll(state) { state.banned = []; state.history = [] },
  },
})

export const {
  toggleBan, addToHistory, setRememberRolled,
  clearBanned, clearHistory, clearAll,
} = abilitiesSlice.actions

export default abilitiesSlice.reducer
