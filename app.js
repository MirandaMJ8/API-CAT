const button = document.getElementById("btnCat");
const btnSave = document.getElementById("btnSave");
const container = document.getElementById("catContainer");
const favContainer = document.getElementById("favContainer");

let currentCatUrl = "";

// Cargar gatos de la API pública
button.addEventListener("click", loadCat);

// Guardar en NUESTRA API (Flask)
btnSave.addEventListener("click", saveFavorite);

async function loadCat() {
    container.innerHTML = "Cargando gato...";
    btnSave.style.display = "none";

    try {
        const response = await fetch("https://api.thecatapi.com/v1/images/search");
        const data = await response.json();
        currentCatUrl = data[0].url;

        container.innerHTML = `
            <div class="card">
                <img src="${currentCatUrl}" alt="Gato">
                <p>¡Qué lindo michi! 😺</p>
            </div>
        `;
        btnSave.style.display = "inline-block";
    } catch (error) {
        container.innerHTML = "Error al cargar 😿";
    }
}

async function saveFavorite() {
    try {
        const response = await fetch("http://127.0.0.1:5000/api/favoritos", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ url: currentCatUrl })
        });
        
        if (response.ok) {
            alert("¡Guardado en tu API de Flask!");
            loadFavorites(); // Refrescar la lista
        }
    } catch (error) {
        console.error("Error conectando con Flask:", error);
    }
}

async function loadFavorites() {
    try {
        const response = await fetch("http://127.0.0.1:5000/api/favoritos");
        const data = await response.json();
        
        favContainer.innerHTML = data.map(gato => `
            <div class="fav-card">
                <img src="${gato.url}" alt="Favorito">
            </div>
        `).join('');
    } catch (error) {
        console.log("El servidor Flask no está activo.");
    }
}

// Cargar favoritos al iniciar
loadFavorites();