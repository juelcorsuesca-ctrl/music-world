
import { useEffect, useState } from 'react'

import {
  FaSearch,
  FaHeart,
  FaMusic,
  FaHome,
  FaCompactDisc,
  FaPlus,
  FaTimes,
  FaHeadphones,
  FaBars,
} from 'react-icons/fa'

import AddSong from './pages/AddSong'

import {
  getSongs,
  deleteSong,
  updateSong,
} from './services/songService'

// Obtener el enlace de reproducción de YouTube
const getYoutubeEmbedUrl = (url) => {
  if (!url) return null

  try {
    const videoUrl = new URL(url)

    if (videoUrl.hostname.includes('youtu.be')) {
      return `https://www.youtube.com/embed/${videoUrl.pathname.slice(1)}`
    }

    if (videoUrl.pathname.includes('/shorts/')) {
      return `https://www.youtube.com/embed/${videoUrl.pathname.split('/shorts/')[1].split('/')[0]}`
    }

    if (videoUrl.pathname.includes('/embed/')) {
      return url
    }

    const videoId = videoUrl.searchParams.get('v')

    return videoId
      ? `https://www.youtube.com/embed/${videoId}`
      : null
  } catch {
    return null
  }
}

function App() {
  const [showAddForm, setShowAddForm] = useState(false)
  const [songToEdit, setSongToEdit] = useState(null)
  const [songs, setSongs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [showFavorites, setShowFavorites] = useState(false)
  const [selectedGenre, setSelectedGenre] = useState('Todos')
  const [selectedSong, setSelectedSong] = useState(null)
  const [showAlbums, setShowAlbums] = useState(false)
  const [selectedAlbum, setSelectedAlbum] = useState(null)
  const [showMobileMenu, setShowMobileMenu] = useState(false)

  // Cargar canciones
  const loadSongs = async () => {
    try {
      const data = await getSongs()
      setSongs(data)
      setError('')
    } catch (error) {
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadSongs()
  }, [])

  // Buscar y filtrar canciones
  const filteredSongs = songs.filter((song) => {
    const title = song.title?.toLowerCase() || ''
    const artist = song.artist?.name?.toLowerCase() || ''
    const searchText = search.toLowerCase()

    const matchesSearch =
      title.includes(searchText) || artist.includes(searchText)

    const matchesFavorites =
      !showFavorites || song.favorite === true

    const matchesGenre =
      selectedGenre === 'Todos' || song.category === selectedGenre

    return matchesSearch && matchesFavorites && matchesGenre
  })

  // Estadísticas
  const totalSongs = songs.length

  const totalFavorites = songs.filter(
    (song) => song.favorite === true
  ).length

  const totalGenres = new Set(
    songs.map((song) => song.category).filter(Boolean)
  ).size

  // Obtener álbumes
  const albums = [
    ...new Set(songs.map((song) => song.album).filter(Boolean)),
  ]

  // Marcar o quitar favoritos
  const handleFavorite = async (song) => {
    try {
      await updateSong(song.id, {
        ...song,
        favorite: !song.favorite,
      })

      await loadSongs()
    } catch {
      alert('No se pudo actualizar el favorito')
    }
  }

  // Eliminar canciones
  const handleDelete = async (id) => {
    const confirmar = window.confirm(
      '¿Estás seguro de eliminar esta canción?'
    )

    if (!confirmar) return

    try {
      await deleteSong(id)
      await loadSongs()
      alert('Canción eliminada correctamente')
    } catch {
      alert('No se pudo eliminar la canción')
    }
  }

  // Ir al inicio
  const goToHome = () => {
    setShowAlbums(false)
    setSelectedAlbum(null)
    setShowFavorites(false)
    setSelectedGenre('Todos')
    setSearch('')
  }

  // Abrir formulario para agregar
  const openAddForm = () => {
    setSongToEdit(null)
    setShowAddForm(true)
  }

  // Estilos del menú
  const navButtonClass = (active) =>
    `flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-semibold transition ${
      active
        ? 'bg-purple-600/20 text-purple-300'
        : 'text-gray-400 hover:bg-white/5 hover:text-white'
    }`

  return (
    <div className="min-h-screen bg-[#10101a] text-white">

      {/* ENCABEZADO */}
      <header className="sticky top-0 z-40 bg-[#151522]/95 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-[1600px] mx-auto px-5 md:px-8 py-4 flex flex-wrap items-center justify-between gap-4">

          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-purple-600 flex items-center justify-center shadow-lg shadow-purple-900/30">
              <FaHeadphones className="text-xl" />
            </div>

            <div>
              <h1 className="text-xl font-extrabold tracking-wide">
                MUSIC <span className="text-purple-400">WORLD</span>
              </h1>

              <p className="text-gray-500 text-xs">
                Tu espacio musical
              </p>
            </div>
          </div>

          {/* BOTÓN MENÚ PARA CELULARES */}
          <button
            onClick={() => setShowMobileMenu(!showMobileMenu)}
            className="md:hidden w-11 h-11 shrink-0 flex items-center justify-center rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xl"
            aria-label="Abrir menú"
          >
            {showMobileMenu ? <FaTimes /> : <FaBars />}
          </button>

          {/* BUSCADOR */}
          <div className="order-3 sm:order-none flex items-center gap-3 bg-[#222232] border border-white/10 px-4 py-3 rounded-xl w-full sm:w-72 md:w-80">
            <FaSearch className="text-gray-400" />

            <input
              type="text"
              placeholder="Buscar canciones o artistas..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-transparent outline-none text-sm w-full text-white placeholder-gray-500"
            />

            {search && (
              <button
                onClick={() => setSearch('')}
                className="text-gray-400 hover:text-white"
                title="Limpiar búsqueda"
              >
                <FaTimes />
              </button>
            )}
          </div>

        </div>
      </header>

      {/* MENÚ DESPLEGABLE PARA CELULARES */}
      {showMobileMenu && (
        <div className="md:hidden bg-[#151522] border-b border-white/10 p-4">
          <nav className="grid grid-cols-2 gap-3">

            <button
              onClick={() => {
                goToHome()
                setShowMobileMenu(false)
              }}
              className={navButtonClass(!showFavorites && !showAlbums)}
            >
              <FaHome />
              Inicio
            </button>

            <button
              onClick={() => {
                setShowAlbums(false)
                setSelectedAlbum(null)
                setShowFavorites(false)
                setShowMobileMenu(false)
              }}
              className={navButtonClass(!showAlbums && !showFavorites)}
            >
              <FaMusic />
              Canciones
            </button>

            <button
              onClick={() => {
                setShowAlbums(false)
                setSelectedAlbum(null)
                setShowFavorites(true)
                setShowMobileMenu(false)
              }}
              className={navButtonClass(showFavorites)}
            >
              <FaHeart />
              Favoritos
            </button>

            <button
              onClick={() => {
                setShowAlbums(true)
                setShowFavorites(false)
                setSelectedAlbum(null)
                setShowMobileMenu(false)
              }}
              className={navButtonClass(showAlbums)}
            >
              <FaCompactDisc />
              Álbumes
            </button>

          </nav>
        </div>
      )}

      <div className="max-w-[1600px] mx-auto flex">

        {/* MENÚ LATERAL */}
        <aside className="hidden md:flex flex-col w-64 shrink-0 min-h-[calc(100vh-80px)] border-r border-white/10 p-6">

          <p className="text-gray-500 text-xs font-bold tracking-widest mb-5">
            MENÚ PRINCIPAL
          </p>

          <nav className="flex flex-col gap-2">

            <button
              onClick={goToHome}
              className={navButtonClass(
                !showFavorites && !showAlbums
              )}
            >
              <FaHome className="text-lg" />
              Inicio
            </button>

            <button
              onClick={() => {
                setShowAlbums(false)
                setSelectedAlbum(null)
                setShowFavorites(false)
              }}
              className={navButtonClass(
                !showAlbums && !showFavorites
              )}
            >
              <FaMusic className="text-lg" />
              Canciones
            </button>

            <button
              onClick={() => {
                setShowAlbums(false)
                setSelectedAlbum(null)
                setShowFavorites(true)
              }}
              className={navButtonClass(showFavorites)}
            >
              <FaHeart className="text-lg" />
              Favoritos
            </button>

            <button
              onClick={() => {
                setShowAlbums(true)
                setShowFavorites(false)
                setSelectedAlbum(null)
              }}
              className={navButtonClass(showAlbums)}
            >
              <FaCompactDisc className="text-lg" />
              Álbumes
            </button>

          </nav>

          <div className="mt-auto bg-gradient-to-br from-purple-900/50 to-pink-900/30 border border-purple-500/20 rounded-2xl p-5">
            <FaHeadphones className="text-3xl text-purple-400 mb-3" />

            <h3 className="font-bold mb-2">
              Vive la música
            </h3>

            <p className="text-gray-400 text-xs leading-6">
              Organiza tus canciones favoritas y descubre nuevos sonidos.
            </p>
          </div>

        </aside>

        {/* CONTENIDO PRINCIPAL */}
        <main className="flex-1 min-w-0 p-5 md:p-8 lg:p-10">

          <div className="flex flex-col gap-9">

            {/* BARRA DE ACCIONES */}
            <div className="flex flex-wrap items-center justify-between gap-4">

              <div>
                <p className="text-gray-500 text-sm">
                  Tu biblioteca musical
                </p>

                <h2 className="text-2xl font-bold mt-1">
                  {showAlbums
                    ? 'Explorar álbumes'
                    : showFavorites
                    ? 'Mis favoritos'
                    : 'Mi música'}
                </h2>
              </div>

              <button
                onClick={openAddForm}
                className="flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 px-5 py-3 rounded-xl font-bold text-sm shadow-lg shadow-purple-900/20 transition"
              >
                <FaPlus />
                Agregar canción
              </button>

            </div>

            {/* FORMULARIO */}
            {showAddForm && (
              <section className="bg-[#1c1c2b] border border-white/10 rounded-2xl p-5 md:p-7">

                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold">
                    {songToEdit
                      ? 'Editar canción'
                      : 'Registrar nueva canción'}
                  </h2>

                  <button
                    onClick={() => {
                      setShowAddForm(false)
                      setSongToEdit(null)
                    }}
                    className="text-gray-400 hover:text-white text-xl"
                  >
                    <FaTimes />
                  </button>
                </div>

                <AddSong
                  songToEdit={songToEdit}
                  onCancel={() => {
                    setShowAddForm(false)
                    setSongToEdit(null)
                  }}
                  onSongAdded={async () => {
                    await loadSongs()
                    setShowAddForm(false)
                    setSongToEdit(null)
                  }}
                />

              </section>
            )}

            {/* BIENVENIDA Y ESTADÍSTICAS */}
            {!showAlbums && !showFavorites && !search && (
              <div className="flex flex-col gap-8">

                {/* BIENVENIDA */}
                <section className="welcome-banner relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#54218c] via-[#7133a8] to-[#a52e83] p-8 md:p-12 lg:p-14 shadow-xl">

                  <div className="relative z-10 max-w-2xl">

                    <span className="inline-block text-purple-200 text-xs md:text-sm font-bold tracking-[0.25em] mb-5">
                      BIENVENIDO A MUSIC WORLD
                    </span>

                    <h2 className="text-3xl md:text-5xl font-extrabold leading-tight mb-5">
                      La música que conecta contigo
                    </h2>

                    <p className="text-purple-100 text-sm md:text-lg leading-8 max-w-xl">
                      Descubre tus canciones favoritas y encuentra nuevos sonidos para cada momento.
                    </p>

                    <button
                      onClick={() => {
                        setShowFavorites(false)
                        setShowAlbums(false)
                        document.getElementById('canciones')?.scrollIntoView({
                          behavior: 'smooth',
                        })
                      }}
                      className="inline-flex items-center justify-center gap-3 mt-8 bg-white text-purple-800 hover:bg-purple-100 px-7 py-4 rounded-xl font-extrabold text-sm shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-300"
                    >
                      <FaMusic />
                      Explorar canciones
                      <span className="text-lg">→</span>
                    </button>

                  </div>

                  <div className="absolute -right-20 -bottom-28 w-80 h-80 rounded-full bg-white/10 blur-3xl"></div>

                  <div className="absolute right-10 top-10 text-white/10 hidden lg:block">
                    <FaCompactDisc className="text-[220px]" />
                  </div>

                </section>

                {/* ESTADÍSTICAS */}
                <section className="stats-container grid grid-cols-1 sm:grid-cols-3 gap-5">

                  <div className="bg-[#1c1c2b] border border-white/10 p-6 rounded-2xl flex items-center gap-5 hover:border-purple-500/50 transition">
                    <div className="w-14 h-14 rounded-xl bg-purple-500/15 flex items-center justify-center">
                      <FaMusic className="text-purple-400 text-2xl" />
                    </div>

                    <div>
                      <p className="text-gray-400 text-sm">
                        Total de canciones
                      </p>

                      <h3 className="text-3xl font-bold mt-1">
                        {totalSongs}
                      </h3>
                    </div>
                  </div>

                  <div className="bg-[#1c1c2b] border border-white/10 p-6 rounded-2xl flex items-center gap-5 hover:border-pink-500/50 transition">
                    <div className="w-14 h-14 rounded-xl bg-pink-500/15 flex items-center justify-center">
                      <FaHeart className="text-pink-400 text-2xl" />
                    </div>

                    <div>
                      <p className="text-gray-400 text-sm">
                        Canciones favoritas
                      </p>

                      <h3 className="text-3xl font-bold mt-1">
                        {totalFavorites}
                      </h3>
                    </div>
                  </div>

                  <div className="bg-[#1c1c2b] border border-white/10 p-6 rounded-2xl flex items-center gap-5 hover:border-blue-500/50 transition">
                    <div className="w-14 h-14 rounded-xl bg-blue-500/15 flex items-center justify-center">
                      <FaCompactDisc className="text-blue-400 text-2xl" />
                    </div>

                    <div>
                      <p className="text-gray-400 text-sm">
                        Géneros musicales
                      </p>

                      <h3 className="text-3xl font-bold mt-1">
                        {totalGenres}
                      </h3>
                    </div>
                  </div>

                </section>

              </div>
            )}

            {/* SECCIÓN DE ÁLBUMES */}
            {showAlbums && (
              <section id="albumes">

                <div className="mb-7">
                  <h2 className="text-2xl font-bold">
                    {selectedAlbum || 'Mis álbumes'}
                  </h2>

                  <p className="text-gray-400 text-sm mt-2">
                    {selectedAlbum
                      ? 'Canciones que pertenecen a este álbum.'
                      : 'Explora los álbumes de tu biblioteca musical.'}
                  </p>
                </div>

                {selectedAlbum ? (
                  <>

                    <button
                      onClick={() => setSelectedAlbum(null)}
                      className="mb-6 text-purple-400 hover:text-purple-300 font-semibold text-sm"
                    >
                      ← Volver a álbumes
                    </button>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">

                      {songs
                        .filter((song) => song.album === selectedAlbum)
                        .map((song) => (
                          <article
                            key={song.id}
                            className="song-card bg-[#1c1c2b] border border-white/10 p-5 rounded-2xl hover:border-purple-500/40 transition"
                          >

                            <div className="h-44 rounded-xl overflow-hidden bg-[#29293d] mb-5">
                              {song.image ? (
                                <img
                                  src={song.image}
                                  alt={`Portada de ${song.title}`}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="h-full flex items-center justify-center text-6xl">
                                  🎵
                                </div>
                              )}
                            </div>

                            <h3 className="font-bold text-lg">
                              {song.title}
                            </h3>

                            <p className="text-gray-400 text-sm mt-1">
                              {song.artist?.name}
                            </p>

                            <p className="text-purple-400 text-xs mt-3">
                              {song.category}
                            </p>

                            <button
                              onClick={() => setSelectedSong(song)}
                              className="mt-5 w-full bg-purple-600 hover:bg-purple-700 py-3 rounded-xl text-sm font-bold transition"
                            >
                              Ver detalles
                            </button>

                          </article>
                        ))}

                    </div>

                  </>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">

                    {albums.map((album) => {
                      const albumSong = songs.find(
                        (song) => song.album === album
                      )

                      const albumSongs = songs.filter(
                        (song) => song.album === album
                      )

                      return (
                        <button
                          key={album}
                          onClick={() => setSelectedAlbum(album)}
                          className="text-left bg-[#1c1c2b] border border-white/10 p-5 rounded-2xl hover:border-purple-500/50 hover:-translate-y-1 transition duration-300"
                        >

                          <div className="h-44 rounded-xl overflow-hidden bg-[#29293d] mb-5">
                            {albumSong?.image ? (
                              <img
                                src={albumSong.image}
                                alt={`Portada de ${album}`}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="h-full flex items-center justify-center text-6xl">
                                💿
                              </div>
                            )}
                          </div>

                          <h3 className="font-bold text-lg line-clamp-2">
                            {album}
                          </h3>

                          <p className="text-gray-400 text-sm mt-2">
                            {albumSong?.artist?.name}
                          </p>

                          <p className="text-gray-500 text-xs mt-3">
                            {albumSongs.length} canción(es)
                          </p>

                          <p className="text-purple-400 text-sm font-semibold mt-4">
                            Ver canciones →
                          </p>

                        </button>
                      )
                    })}

                    {albums.length === 0 && (
                      <p className="text-gray-400">
                        Todavía no hay álbumes registrados.
                      </p>
                    )}

                  </div>
                )}

              </section>
            )}

            {/* LISTA DE CANCIONES */}
            {!showAlbums && (
              <section id="canciones">

                <div className="flex flex-wrap items-end justify-between gap-4 mb-7">

                  <div>
                    <h2 className="text-2xl font-bold">
                      {showFavorites
                        ? 'Mis canciones favoritas'
                        : 'Canciones populares'}
                    </h2>

                    <p className="text-gray-400 text-sm mt-2">
                      {filteredSongs.length} canción(es) encontradas
                    </p>
                  </div>

                  <div>
                    <label className="block text-gray-400 text-xs mb-2">
                      Filtrar por género
                    </label>

                    <select
                      value={selectedGenre}
                      onChange={(e) => setSelectedGenre(e.target.value)}
                      className="bg-[#1c1c2b] text-white px-4 py-3 rounded-xl border border-white/10 outline-none text-sm"
                    >
                      <option value="Todos">Todos los géneros</option>
                      <option value="Reguetón">Reguetón</option>
                      <option value="Pop">Pop</option>
                      <option value="Pop latino">Pop latino</option>
                      <option value="Salsa">Salsa</option>
                      <option value="Bachata">Bachata</option>
                      <option value="Vallenato">Vallenato</option>
                      <option value="Rock">Rock</option>
                    </select>
                  </div>

                </div>

                {loading && (
                  <p className="text-gray-400 py-8">
                    Cargando canciones...
                  </p>
                )}

                {error && (
                  <p className="text-red-400 py-5">
                    {error}
                  </p>
                )}

                {!loading && !error && filteredSongs.length === 0 && (
                  <div className="bg-[#1c1c2b] border border-white/10 rounded-2xl p-10 text-center">
                    <FaMusic className="text-4xl text-gray-600 mx-auto mb-4" />

                    <h3 className="font-bold text-lg">
                      No se encontraron canciones
                    </h3>

                    <p className="text-gray-400 text-sm mt-2">
                      Prueba con otra búsqueda o cambia el filtro.
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">

                  {filteredSongs.map((song) => (
                    <article
                      key={song.id}
                      className="song-card bg-[#1c1c2b] border border-white/10 p-5 rounded-2xl hover:border-purple-500/40"
                    >

                      <div className="relative h-48 rounded-xl overflow-hidden bg-[#29293d] mb-5">

                        {song.image ? (
                          <img
                            src={song.image}
                            alt={`Portada de ${song.title}`}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="h-full flex items-center justify-center text-6xl">
                            🎵
                          </div>
                        )}

                        <button
                          onClick={() => handleFavorite(song)}
                          className="absolute top-3 right-3 w-10 h-10 rounded-full bg-black/60 flex items-center justify-center hover:scale-110 transition"
                          title={
                            song.favorite
                              ? 'Quitar de favoritos'
                              : 'Agregar a favoritos'
                          }
                        >
                          <FaHeart
                            className={
                              song.favorite
                                ? 'text-pink-500'
                                : 'text-white'
                            }
                          />
                        </button>

                      </div>

                      <h3 className="font-bold text-lg truncate">
                        {song.title}
                      </h3>

                      <p className="text-gray-400 text-sm mt-1">
                        {song.artist?.name}
                      </p>

                      <div className="flex justify-between items-center mt-4 gap-2">

                        <span className="bg-purple-500/15 text-purple-300 text-xs px-3 py-1.5 rounded-full">
                          {song.category || 'Sin género'}
                        </span>

                        <span className="text-gray-500 text-xs">
                          {song.year}
                        </span>

                      </div>

                      <p className="text-gray-400 text-xs mt-4 truncate">
                        Álbum: {song.album || 'Sin álbum'}
                      </p>

                      <div className="flex gap-2 mt-5">

                        <button
                          onClick={() => setSelectedSong(song)}
                          className="flex-1 bg-purple-600 hover:bg-purple-700 py-2.5 rounded-lg text-xs font-bold transition"
                        >
                          Ver detalles
                        </button>

                        <button
                          onClick={() => {
                            setSelectedSong(null)
                            setSongToEdit(song)
                            setShowAddForm(true)
                            window.scrollTo({
                              top: 0,
                              behavior: 'smooth',
                            })
                          }}
                          className="flex-1 bg-blue-600/80 hover:bg-blue-700 py-2.5 rounded-lg text-xs font-bold transition"
                        >
                          Editar
                        </button>

                      </div>

                      <button
                        onClick={() => handleDelete(song.id)}
                        className="w-full mt-2 bg-red-600/10 hover:bg-red-600 text-red-400 hover:text-white border border-red-500/20 py-2.5 rounded-lg text-xs font-bold transition"
                      >
                        Eliminar canción
                      </button>

                    </article>
                  ))}

                </div>

              </section>
            )}

          </div>
        </main>
      </div>

      {/* MODAL DE DETALLES */}
      {selectedSong && (
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto"
          onClick={() => setSelectedSong(null)}
        >

          <div
            className="bg-[#1c1c2b] border border-white/10 max-w-xl w-full p-6 md:p-8 rounded-2xl my-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl md:text-2xl font-bold text-purple-400">
                Detalles de la canción
              </h2>

              <button
                onClick={() => setSelectedSong(null)}
                className="text-gray-400 hover:text-white text-xl"
              >
                <FaTimes />
              </button>
            </div>

            {selectedSong.image && (
              <img
                src={selectedSong.image}
                alt={`Portada de ${selectedSong.title}`}
                className="w-40 h-40 object-cover rounded-xl mx-auto mb-6"
              />
            )}

            {selectedSong.youtubeUrl && (
              <div className="mb-6">
                <h3 className="text-white font-bold mb-3">
                  Escuchar canción
                </h3>

                {getYoutubeEmbedUrl(selectedSong.youtubeUrl) ? (
                  <iframe
                    width="100%"
                    height="250"
                    src={getYoutubeEmbedUrl(selectedSong.youtubeUrl)}
                    title={`Reproductor de ${selectedSong.title}`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    className="rounded-xl"
                  ></iframe>
                ) : (
                  <p className="text-gray-400 text-sm">
                    El enlace de YouTube no es válido.
                  </p>
                )}
              </div>
            )}

            <div className="space-y-3 text-gray-300 text-sm">

              <p>
                <strong className="text-white">Canción:</strong>{' '}
                {selectedSong.title}
              </p>

              <p>
                <strong className="text-white">Artista:</strong>{' '}
                {selectedSong.artist?.name}
              </p>

              <p>
                <strong className="text-white">País:</strong>{' '}
                {selectedSong.artist?.country || 'No especificado'}
              </p>

              <p>
                <strong className="text-white">Género:</strong>{' '}
                {selectedSong.category}
              </p>

              <p>
                <strong className="text-white">Estado de ánimo:</strong>{' '}
                {selectedSong.mood}
              </p>

              <p>
                <strong className="text-white">Álbum:</strong>{' '}
                {selectedSong.album}
              </p>

              <p>
                <strong className="text-white">Año:</strong>{' '}
                {selectedSong.year}
              </p>

              <p>
                <strong className="text-white">Duración:</strong>{' '}
                {selectedSong.duration} segundos
              </p>

              <p className="leading-6">
                <strong className="text-white">Descripción:</strong>{' '}
                {selectedSong.description}
              </p>

            </div>

            <button
              onClick={() => setSelectedSong(null)}
              className="w-full mt-7 bg-purple-600 hover:bg-purple-700 py-3 rounded-xl font-bold transition"
            >
              Cerrar
            </button>

          </div>
        </div>
      )}

    </div>
  )
}

export default App
