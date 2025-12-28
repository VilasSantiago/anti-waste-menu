<script>
  import { onMount } from 'svelte'; // Importamos esto para leer la memoria al iniciar

  // --- VARIABLES ---
  let ingredientes = "";
  let recetas = [];
  let cargando = false;
  let error = null;
  
  // Nueva variable para favoritos
  let favoritos = [];

  // --- AL INICIAR LA APP ---
  onMount(() => {
    // 1. Buscamos si hay algo guardado en el navegador
    const guardados = localStorage.getItem('misRecetasFavoritas');
    if (guardados) {
      favoritos = JSON.parse(guardados);
    }
  });

  // --- FUNCIONES ---
  async function cocinar() {
    if (!ingredientes.trim()) return;
    
    cargando = true;
    error = null;
    recetas = []; 

    try {
      const response = await fetch('http://localhost:3000/api/recetas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ingredientes })
      });

      if (!response.ok) throw new Error('Error del servidor');

      const datos = await response.json();
      recetas = datos;
    } catch (e) {
      error = "Error al conectar con el Chef IA.";
      console.error(e);
    } finally {
      cargando = false;
    }
  }

  // Nueva función: Guardar o Borrar
  function toggleFavorito(receta) {
    // Verificamos si ya existe (buscando por el nombre)
    const existeIndex = favoritos.findIndex(f => f.nombre === receta.nombre);

    if (existeIndex >= 0) {
      // Si existe, lo sacamos (borrar)
      favoritos.splice(existeIndex, 1);
      favoritos = favoritos; // Actualizar Svelte
    } else {
      // Si no existe, lo agregamos
      favoritos = [...favoritos, receta];
    }

    // Guardamos en el navegador (La magia de la persistencia)
    localStorage.setItem('misRecetasFavoritas', JSON.stringify(favoritos));
  }
  
  // Ayuda visual para saber si una receta es favorita
  function esFavorita(receta) {
    return favoritos.some(f => f.nombre === receta.nombre);
  }
</script>

<main class="min-h-screen bg-gray-100 p-8 font-sans">
  <div class="max-w-2xl mx-auto">
    
    <h1 class="text-4xl font-bold text-center text-emerald-600 mb-2">
      🍳 Cocina Anti-Desperdicio
    </h1>
    <p class="text-center text-gray-600 mb-8">
      Dime qué tienes en la nevera y la IA te dirá qué cocinar.
    </p>

    <div class="bg-white p-6 rounded-lg shadow-md mb-8">
      <label class="block text-sm font-medium text-gray-700 mb-2" for="ingredients">
        Ingredientes disponibles:
      </label>
      <textarea 
        bind:value={ingredientes} 
        class="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-emerald-500 focus:outline-none"
        rows="3"
        placeholder="Ej: 2 huevos, medio tomate, un poco de queso..."
      ></textarea>
      
      <button 
        on:click={cocinar} 
        disabled={cargando}
        class="mt-4 w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-4 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {cargando ? 'Consultando al Chef...' : '¡Crear Recetas!'}
      </button>

      {#if error}
        <div class="mt-4 p-3 bg-red-100 text-red-700 rounded border border-red-200">
          {error}
        </div>
      {/if}
    </div>

    <div class="space-y-6 mb-12">
      {#if recetas.length > 0}
        <h2 class="text-xl font-bold text-gray-700">Recetas Nuevas:</h2>
      {/if}
      
      {#each recetas as receta}
        <div class="bg-white rounded-lg shadow-md overflow-hidden border-l-4 border-emerald-500 relative">
          
          <button 
            on:click={() => toggleFavorito(receta)}
            class="absolute top-4 right-4 text-2xl hover:scale-110 transition-transform"
            title="Guardar en favoritos"
          >
            {esFavorita(receta) ? '❤️' : '🤍'}
          </button>

          <div class="p-6">
            <h2 class="text-2xl font-bold text-gray-800 pr-8">{receta.nombre}</h2>
            <p class="text-sm text-gray-500 mb-2">⏱️ {receta.tiempo} | 📊 {receta.dificultad}</p>
            
            <div class="mt-4">
              <h3 class="font-bold text-gray-700">Ingredientes:</h3>
              <p class="text-gray-600 text-sm">{receta.ingredientes.join(', ')}</p>
            </div>
             <div class="mt-4">
              <h3 class="font-bold text-gray-700">Pasos:</h3>
              <ol class="list-decimal list-inside text-sm text-gray-600">
                 {#each receta.pasos as paso}
                    <li>{paso}</li>
                 {/each}
              </ol>
            </div>
          </div>
        </div>
      {/each}
    </div>

    {#if favoritos.length > 0}
      <hr class="border-gray-300 my-8">
      <h2 class="text-2xl font-bold text-emerald-700 mb-4">⭐ Mis Recetas Guardadas</h2>
      
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        {#each favoritos as fav}
          <div class="bg-yellow-50 p-4 rounded-lg border border-yellow-200 relative">
             <button 
                on:click={() => toggleFavorito(fav)}
                class="absolute top-2 right-2 hover:text-red-500"
              >
                ❌
              </button>
            <h3 class="font-bold text-lg text-gray-800">{fav.nombre}</h3>
            <p class="text-xs text-gray-500 mb-2">{fav.tiempo}</p>
            <details>
              <summary class="cursor-pointer text-emerald-600 text-sm font-medium">Ver receta</summary>
              <p class="mt-2 text-sm text-gray-600 whitespace-pre-line">
                {fav.pasos.join('\n')}
              </p>
            </details>
          </div>
        {/each}
      </div>
    {/if}

  </div>
</main>