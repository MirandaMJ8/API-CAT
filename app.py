from flask import Flask, jsonify, request
from flask_cors import CORS

app = Flask(__name__)
CORS(app) # Importante para que el JS pueda conectar con Flask

# "Base de datos" temporal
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
        "url": datos.get('url'),
        "fecha": "Recién guardado"
    }
    favoritos.append(nuevo_gato)
    return jsonify(nuevo_gato), 201

if __name__ == '__main__':
    app.run(debug=True, port=5000)