
const fs = require('fs')
const path = require('path')

const dbPath = path.join(__dirname, '..', 'db.json')

function normalize(text = '') {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9 ]/g, '')
    .trim()
}

async function buscarPortada(song) {
  const titulo = song.title || ''
  const artista = typeof song.artist === 'object'
    ? song.artist.name
    : song.artist || ''

  const termino = encodeURIComponent(`${titulo} ${artista}`)
  const url = `https://itunes.apple.com/search?term=${termino}&entity=song&limit=10&country=CO`

  try {
    const response = await fetch(url)
    const data = await response.json()

    const resultados = data.results || []
    const tituloBuscado = normalize(titulo)
    const artistaBuscado = normalize(artista)

    const coincidencia = resultados.find(item => {
      const tituloEncontrado = normalize(item.trackName)
      const artistaEncontrado = normalize(item.artistName)

      return (
        tituloEncontrado === tituloBuscado &&
        artistaEncontrado === artistaBuscado
      )
    })

    if (!coincidencia) return null

    return coincidencia.artworkUrl100
      ?.replace('100x100bb', '600x600bb')
  } catch (error) {
    console.log(`Error buscando: ${titulo}`)
    return null
  }
}

async function actualizarCanciones() {
  const db = JSON.parse(fs.readFileSync(dbPath, 'utf8'))

  if (!Array.isArray(db.songs)) {
    console.log('No se encontró la lista songs en db.json')
    return
  }

  let actualizadas = 0

  for (const song of db.songs) {
    console.log(`Buscando portada: ${song.title}`)

    const imagen = await buscarPortada(song)

    if (imagen) {
      song.image = imagen
      actualizadas++
      console.log('Portada encontrada')
    } else {
      console.log('No se encontró una coincidencia exacta')
    }

    await new Promise(resolve => setTimeout(resolve, 300))
  }

  fs.writeFileSync(dbPath, JSON.stringify(db, null, 2), 'utf8')

  console.log('--------------------------')
  console.log(`Proceso terminado: ${actualizadas} portadas actualizadas`)
}

actualizarCanciones()
