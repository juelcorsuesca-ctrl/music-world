
const API_URL = 'http://localhost:3000/songs'

// Obtener todas las canciones
export const getSongs = async () => {
  const response = await fetch(API_URL)

  if (!response.ok) {
    throw new Error('Error al obtener las canciones')
  }

  return await response.json()
}

// Obtener una canción por ID
export const getSongById = async (id) => {
  const response = await fetch(`${API_URL}/${id}`)

  if (!response.ok) {
    throw new Error('Canción no encontrada')
  }

  return await response.json()
}

// Crear una canción
export const createSong = async (song) => {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(song),
  })

  if (!response.ok) {
    throw new Error('Error al crear la canción')
  }

  return await response.json()
}

// Actualizar una canción
export const updateSong = async (id, song) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(song),
  })

  if (!response.ok) {
    throw new Error('Error al actualizar la canción')
  }

  return await response.json()
}

// Eliminar una canción
export const deleteSong = async (id) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: 'DELETE',
  })

  if (!response.ok) {
    throw new Error('Error al eliminar la canción')
  }

  return true
}
