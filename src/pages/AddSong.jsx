
import { useState } from 'react'
import { createSong, updateSong } from '../services/songService'

function AddSong({ onSongAdded, onCancel, songToEdit }) {
  const [form, setForm] = useState({
    title: songToEdit?.title || '',
    artist: songToEdit?.artist?.name || '',
    country: songToEdit?.artist?.country || '',
    category: songToEdit?.category || '',
    mood: songToEdit?.mood || '',
    duration: songToEdit?.duration || '',
    album: songToEdit?.album || '',
    year: songToEdit?.year || '',
    description: songToEdit?.description || '',
    image: songToEdit?.image || '',
    youtubeUrl: songToEdit?.youtubeUrl || '',
    
  })

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      const newSong = {
        title: form.title,
        artist: {
          name: form.artist,
          country: form.country,
        },
        category: form.category,
        mood: form.mood,
        duration: Number(form.duration),
        album: form.album,
        year: Number(form.year),
        tags: songToEdit?.tags || [form.category],
        description: form.description,
        image: form.image,
        youtubeUrl: form.youtubeUrl,
        favorite: songToEdit?.favorite || false,
      }

      if (songToEdit) {
        await updateSong(songToEdit.id, newSong)
        alert('¡Canción actualizada correctamente!')
      } else {
        await createSong(newSong)
        alert('¡Canción registrada correctamente!')
      }

      onSongAdded()
    } catch (error) {
      alert('No se pudo guardar la canción')
    }
  }

  return (
    <div className="max-w-2xl mx-auto bg-[#1c1c2b] p-8 rounded-2xl">

      <h2 className="text-2xl font-bold text-purple-400 mb-6">
        {songToEdit ? 'Editar canción' : 'Agregar nueva canción'}
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">

        <input
          name="title"
          placeholder="Nombre de la canción"
          value={form.title}
          onChange={handleChange}
          required
          className="w-full p-3 rounded-lg bg-[#29293d] outline-none"
        />

        <input
          name="artist"
          placeholder="Nombre del artista"
          value={form.artist}
          onChange={handleChange}
          required
          className="w-full p-3 rounded-lg bg-[#29293d] outline-none"
        />

        <input
          name="country"
          placeholder="País del artista"
          value={form.country}
          onChange={handleChange}
          required
          className="w-full p-3 rounded-lg bg-[#29293d] outline-none"
        />

        <select
          name="category"
          value={form.category}
          onChange={handleChange}
          required
          className="w-full p-3 rounded-lg bg-[#29293d]"
        >
          <option value="">Selecciona un género</option>
          <option value="Reguetón">Reguetón</option>
          <option value="Pop">Pop</option>
          <option value="Pop latino">Pop latino</option>
          <option value="Salsa">Salsa</option>
          <option value="Bachata">Bachata</option>
          <option value="Vallenato">Vallenato</option>
          <option value="Rock">Rock</option>
        </select>

        <input
          name="mood"
          placeholder="Estado de ánimo"
          value={form.mood}
          onChange={handleChange}
          required
          className="w-full p-3 rounded-lg bg-[#29293d] outline-none"
        />

        <input
          name="duration"
          type="number"
          placeholder="Duración en segundos"
          value={form.duration}
          onChange={handleChange}
          min="1"
          required
          className="w-full p-3 rounded-lg bg-[#29293d] outline-none"
        />

        <input
          name="album"
          placeholder="Nombre del álbum"
          value={form.album}
          onChange={handleChange}
          required
          className="w-full p-3 rounded-lg bg-[#29293d] outline-none"
        />

        <input
          name="year"
          type="number"
          placeholder="Año de lanzamiento"
          value={form.year}
          onChange={handleChange}
          min="1900"
          required
          className="w-full p-3 rounded-lg bg-[#29293d] outline-none"
        />

        <textarea
          name="description"
          placeholder="Descripción de la canción"
          value={form.description}
          onChange={handleChange}
          required
          className="w-full p-3 rounded-lg bg-[#29293d] outline-none"
        />
<input
  name="image"
  type="url"
  placeholder="URL de la imagen de portada"
  value={form.image}
  onChange={handleChange}
  className="w-full p-3 rounded-lg bg-[#29293d] outline-none"
/>
<input
  name="youtubeUrl"
  type="url"
  placeholder="Enlace de YouTube de la canción"
  value={form.youtubeUrl}
  onChange={handleChange}
  className="w-full p-3 rounded-lg bg-[#29293d] outline-none"
/>
        <div className="flex gap-3">
          <button
            type="submit"
            className="bg-purple-600 hover:bg-purple-700 px-6 py-3 rounded-lg font-bold"
          >
            {songToEdit ? 'Actualizar canción' : 'Guardar canción'}
          </button>

          <button
            type="button"
            onClick={onCancel}
            className="bg-gray-600 hover:bg-gray-700 px-6 py-3 rounded-lg"
          >
            Cancelar
          </button>
        </div>

      </form>
    </div>
  )
}

export default AddSong
