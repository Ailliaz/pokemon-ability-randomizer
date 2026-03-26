import { writeFileSync } from 'fs'

const outDir = 'dist/pokemon-ability-randomizer'

const bat = `@echo off\r\ncd /d "%~dp0"\r\nstart "" "pokemon-ability-randomizer-win_x64.exe"\r\n`
writeFileSync(`${outDir}/Launch.bat`, bat)

console.log('Created Launch.bat in', outDir)
