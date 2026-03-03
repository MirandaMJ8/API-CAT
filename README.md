# 🐱 Práctica: Cat App Fullstack (Flask + JS)

Esta aplicación permite visualizar imágenes aleatorias de gatos consumiendo una API pública y guardar tus favoritos en una **API propia** desarrollada en Python.

---

## 🛠️ Código de la Aplicación

### 1. Backend (Python + Flask) - `app.py`
```python
from flask import Flask, jsonify, request
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

# Base de datos en memoria
favoritos = []

@app.route('/api/favoritos', methods=['GET'])
def get_favoritos():
    return jsonify(favoritos), 200

@app.route('/api/favoritos', methods=['POST'])
def add_favorito():
    datos = request.get_json()
    if not datos or 'url' not in datos:
        return jsonify({"error": "Faltan datos"}), 400
    
    nuevo_gato = {
        "id": len(favoritos) + 1,
        "url": datos.get('url')
    }
    favoritos.append(nuevo_gato)
    return jsonify(nuevo_gato), 201

if __name__ == '__main__':
    app.run(debug=True, port=5000)

```

### 2. Frontend (HTML) - `index.html`

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <title>Cat Api + Flask</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <div class="container">
    <h1>Gatitos para alegrarte el día 🐱</h1>
    <div class="controls">
      <button id="btnCat">Mostrar otro gato</button>
      <button id="btnSave" style="display:none; background: #4caf50;">💖 Guardar Favorito</button>
    </div>
    <div id="catContainer"></div>
    <hr>
    <h3>Mis Favoritos (Desde mi API Flask)</h3>
    <div id="favContainer" class="fav-grid"></div>
  </div>
  <script src="app.js"></script>
</body>
</html>

```

### 3. Lógica (JavaScript) - `app.js`

```javascript
const button = document.getElementById("btnCat");
const btnSave = document.getElementById("btnSave");
const container = document.getElementById("catContainer");
const favContainer = document.getElementById("favContainer");

let currentCatUrl = "";

button.addEventListener("click", loadCat);
btnSave.addEventListener("click", saveFavorite);

async function loadCat() {
    container.innerHTML = "Cargando gato...";
    btnSave.style.display = "none";
    try {
        const response = await fetch("[https://api.thecatapi.com/v1/images/search](https://api.thecatapi.com/v1/images/search)");
        const data = await response.json();
        currentCatUrl = data[0].url;
        container.innerHTML = `<div class="card"><img src="${currentCatUrl}"><p>¡Lindo michi!</p></div>`;
        btnSave.style.display = "inline-block";
    } catch (error) {
        container.innerHTML = "Error al cargar 😿";
    }
}

async function saveFavorite() {
    try {
        await fetch("[http://127.0.0.1:5000/api/favoritos](http://127.0.0.1:5000/api/favoritos)", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ url: currentCatUrl })
        });
        loadFavorites();
    } catch (error) {
        console.error("Error al conectar con Flask");
    }
}

async function loadFavorites() {
    try {
        const response = await fetch("[http://127.0.0.1:5000/api/favoritos](http://127.0.0.1:5000/api/favoritos)");
        const data = await response.json();
        favContainer.innerHTML = data.map(g => `<div class="fav-card"><img src="${g.url}"></div>`).join('');
    } catch (e) {}
}

loadFavorites();

```

### 4. Estilos (CSS) - `styles.css`

```css
body { font-family: sans-serif; background-color: #fff7f3; text-align: center; }
.container { padding: 20px; }
button { padding: 12px; border-radius: 20px; border: none; cursor: pointer; color: white; background: #ff7b54; margin: 5px; }
.card { background: white; padding: 15px; border-radius: 15px; display: inline-block; box-shadow: 0 4px 10px rgba(0,0,0,0.1); }
.card img { max-width: 300px; border-radius: 10px; }
.fav-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(100px, 1fr)); gap: 10px; padding: 20px; }
.fav-card img { width: 100%; border-radius: 5px; }

```

---

## 📝 Explicación del código JS

El archivo `app.js` gestiona la comunicación entre el usuario, la API externa y nuestro servidor local:

1. **`loadCat()`**: Utiliza `fetch` con la palabra clave `await` para obtener una imagen de *The Cat API*. Al recibirla, actualiza el DOM e interactúa con la interfaz mostrando el botón de guardado.
2. **`saveFavorite()`**: Envía una petición `POST` a nuestra API Flask (`localhost:5000`) enviando la URL de la imagen actual en el cuerpo de la petición (body) en formato JSON.
3. **`loadFavorites()`**: Realiza una petición `GET` a nuestro servidor para recuperar la lista de gatos guardados y los renderiza dinámicamente en la galería inferior.

---

## ⚙️ Cómo funciona la aplicación

1. **Inicio**: Al cargar la página, JS intenta recuperar favoritos previos de la API Flask.
2. **Interacción Pública**: El usuario solicita un gato aleatorio. JS hace una petición asíncrona a la API externa y muestra el resultado.
3. **Persistencia Local**: Si el usuario pulsa "Guardar", la URL de la imagen se envía a nuestro servidor Python, el cual la almacena en una lista interna.
4. **Actualización en tiempo real**: Tras guardar, el frontend se sincroniza con el backend volviendo a pedir la lista actualizada y mostrándola sin recargar el navegador.