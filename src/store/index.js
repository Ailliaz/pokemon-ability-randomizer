import { configureStore } from '@reduxjs/toolkit'
import abilitiesReducer from './abilitiesSlice'

const store = configureStore({
  reducer: { abilities: abilitiesReducer },
})

store.subscribe(() => {
  const { banned, history, rememberRolled } = store.getState().abilities
  localStorage.setItem('banned-abilities', JSON.stringify(banned))
  localStorage.setItem('rolled-history', JSON.stringify(history))
  localStorage.setItem('remember-rolled', JSON.stringify(rememberRolled))
})

export default store
