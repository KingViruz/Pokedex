import './styles/global.css'
import { useEffect, useMemo, useState } from "react";

const URL = "https://pokeapi.co/api/v2/pokemon/";
const TYPES = ["ver-todos","normal","fire","water","grass","electric","ice","fighting","poison","ground","flying","psychic","bug","rock","ghost","dark","dragon","steel","fairy","favoritos"];

export default function App() {
  const [all, setAll] = useState([]);
  const [filter, setFilter] = useState("ver-todos");
  const [queryBuscador, setQueryBuscador] = useState("");
  const [loading, setLoading] = useState(true);
  const [favorites, setFavorites] = useState([]);

  useEffect(() => {
    let cancel = false;
    (async () => {
      setLoading(true);
      const ids = Array.from({ length: 151 }, (_, i) => i + 1);
      const data = await Promise.all(ids.map(id => fetch(`${URL}${id}`).then(r => r.json())));
      if (!cancel) { setAll(data); setLoading(false); }
    })();
    return () => { cancel = true; };
  }, []);

  // Guardado de pokemones en el storage
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('pokedex:favorites') || '[]');
    if (Array.isArray(saved)){
      setFavorites(saved);
    }
  }, []);
  

    // anadir/quitar de favoritos
    const toggleFavorite = (id) => {
      setFavorites((pokeFav) =>
        pokeFav.includes(id) ? pokeFav.filter((f) => f !== id) : [...pokeFav, id]
      );
    };

    //Filtros en header y tambien buscador
    const listPokemon = useMemo(() => {
      let base = all;
      if (filter !== 'ver-todos' && filter !== 'favoritos') {
        base = base.filter((p) => p.types.some((t) => t.type.name === filter));
      }
      if (filter === 'favoritos') {
        base = base.filter((p) => favorites.includes(p.id));
      }
      const pokemonesABuscar = queryBuscador.trim().toLowerCase();
      if (pokemonesABuscar) {
          base = base.filter(pokeData => {
            const nameMatch = pokeData.name.toLowerCase().includes(pokemonesABuscar);
            const idSemiMatch = String(pokeData.id).padStart(3, "0");
            const idMatch = idSemiMatch.includes(pokemonesABuscar) || String(pokeData.id).includes(pokemonesABuscar);
            return nameMatch || idMatch;
        });
      }
      return base;
    }, [all, filter, queryBuscador, favorites]);

  return (
    <main className='pokedex-container'>
      <header>
        <nav className="nav">
          <img src="/logo.png" alt="Logo Pokédex" />
          <ul className="nav-list">
            {TYPES.map(t => (
              <li key={t} className="nav-item">
                <button
                  className={`btn btn-header ${t !== "ver-todos" ? t : ""}`}
                  id={t}
                  onClick={() => setFilter(t)}
                >
                  {t === "ver-todos" ? "Ver todos" : t[0].toUpperCase()+t.slice(1)}
                </button>
              </li>
            ))}
          </ul>

          {/* Buscador */}
          <div className="search-contenedor">
            <input
              type="text"
              className="search-input"
              placeholder="Buscar por nombre/id"
              value={queryBuscador}
              onChange={(e) => setQueryBuscador(e.target.value)}
            />

          </div>
        </nav>
      </header>

      <section id="todos">
        <div className="pokemon-todos" id="listaPokemon">
          {loading && <p>Cargando pokemones…</p>}
          {!loading && listPokemon.length === 0 && <p>No se encontraron resultados.</p>}
          {!loading && listPokemon.map(poke => {
            const tipos = poke.types.map(t => t.type.name);
            const pokeId = String(poke.id).padStart(3,"0");
            const heightM = (poke.height/10).toFixed(1);
            const weightKg = (poke.weight/10).toFixed(1);
            const checked = favorites.includes(poke.id); // comprobar si un pokemon esta agregado a favs
            const favId = `favorite-${poke.id}`;
            return (
              <div key={poke.id} className="pokemon">
                <p className="pokemon-id-back">#{pokeId}</p>
                <div className="pokemon-imagen">
                  <img src={poke.sprites.other["official-artwork"].front_default} alt={poke.name} />
                </div>
                <div className="pokemon-info">
                  <div className="nombre-contenedor">
                    <p className="pokemon-id">#{pokeId}</p>
                    <h2 className="pokemon-nombre">{poke.name}</h2>
                  </div>
                  <div className="pokemon-tipos">
                    {tipos.map(tipo => <p key={tipo} className={`${tipo} tipo`}>{tipo.toUpperCase()}</p>)}
                  </div>
                  <div className="pokemon-stats">
                    <p className="stat">{heightM}m</p>
                    <p className="stat">{weightKg}kg</p>
                  </div>
                </div>
                {/* Me inspire en la pagina q da componentes llamada universe.io */}
                <div className="fav">
                  <input
                    type="checkbox"
                    id={favId}
                    name="favorite-checkbox"
                    value="favorite-button"
                    checked={checked}
                    onChange={() => toggleFavorite(poke.id)}
                  />
                  <label htmlFor={favId} className="container">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="feather feather-heart">
                      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                    </svg>
                  </label>
                </div>

              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
