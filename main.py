import os
import datetime
import random
from flask import Flask, jsonify, render_template, request

app = Flask(
    __name__,
    static_folder="static",
    template_folder="templates",
)
app.config["TEMPLATES_AUTO_RELOAD"] = False
# Allow static files to be cached by the browser
app.config["SEND_FILE_MAX_AGE_DEFAULT"] = 31536000

def no_cache(response):
    response.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, max-age=0"
    response.headers["Pragma"] = "no-cache"
    response.headers["Expires"] = "0"
    return response

DAILY_REWARD = 30

GAME_ITEMS = [
    {
        "id": "arepa",
        "name": "Arepa de Queso",
        "type": "food",
        "cost": 20,
        "emoji": "🥙",
        "sprite": "img/Comida/arepa.svg",
        "description": "Snack calientito para recuperar el hambre y el cariño de Yogui.",
    },
    {
        "id": "samosa",
        "name": "Samosa de Pollo",
        "type": "food",
        "cost": 25,
        "emoji": "🥟",
        "sprite": "img/Comida/samosa.svg",
        "description": "Un bocado indio con sabor casero que sube diversión.",
    },
    {
        "id": "burger",
        "name": "Burger Americana",
        "type": "food",
        "cost": 30,
        "emoji": "🍔",
        "sprite": "img/Comida/burger.svg",
        "description": "La hamburguesa favorita para momentos de juego y energía.",
    },
    {
        "id": "cookie",
        "name": "Galleta de Chispas",
        "type": "food",
        "cost": 10,
        "emoji": "🍪",
        "sprite": "img/Comida/snack_cookie.svg",
        "description": "Una deliciosa galleta recién horneada con chispitas.",
    },
    {
        "id": "donut",
        "name": "Dona Glaseada",
        "type": "food",
        "cost": 12,
        "emoji": "🍩",
        "sprite": "img/Comida/snack_donut.svg",
        "description": "Dona súper esponjosa con glaseado rosa y chispas.",
    },

]

DIALOGUE_LINES = {
    "happy": [
        "¡Hola Mai! Qué feliz estoy de verte hoy. 🧸",
        "Hacemos el mejor equipo del mundo. ¡Hoy será un gran día!",
        "¡Qué alegría estar contigo! Let's do it!",
    ],
    "hungry": [
        "Mai, mi pancita hace ruido... ¿Me das una arepa? 🥙",
        "Tengo ganas de comer algo rico, como una samosa. 🥟",
        "Una hamburguesa me vendría genial ahora mismo. 🍔",
    ],
    "sleepy": [
        "Ya es hora de ir a dormir, Mai. Apaga la tablet y descansa. 💤",
        "Buenas noches, Mai. Sueña con cosas hermosas.",
        "Te cuido en tus sueños desde Panamá hasta Los Ángeles. Descansa. ✨",
    ],
    "playful": [
        "¡Tengo mucha energía! Vamos a jugar. 🎮",
        "¡A ver cuántos snacks logramos atrapar hoy!",
        "¡Mueve tus deditos! Estoy listo para jugar.",
    ],
    "love": [
        "Te quiero muchísimo, Mai. Eres mi persona favorita. 💜",
        "Gracias por cuidarme tanto siempre. Te mando un abrazo.",
        "Aunque estemos lejos, mi corazón de oso está contigo. 🧸",
    ],
    "studying": [
        "¡Shh! Estoy concentrado repasando mis notas para tus clases. 📚",
        "Mucho éxito en tus clases de la universidad, Mai. ¡Tú puedes!",
        "¿Hacemos una pausa para estudiar juntos?",
    ]
}

QUESTS = [
    {
        "id": "catch-snacks",
        "title": "Atrapa snacks con Yogui",
        "description": "Haz 8 clicks sobre los snacks que caen antes de que termine el juego.",
        "reward": 12,
    },

    {
        "id": "love-note",
        "title": "Cuida a Yogui hoy",
        "description": "Aumenta el afecto alimentando o jugando con Yogui.",
        "reward": 10,
    },
]


def choose_dialogue(mood="happy", hour=None, day_count=1):
    if hour is None:
        hour = datetime.datetime.now().hour
    phase = "mañana" if hour < 12 else "tarde" if hour < 18 else "noche"
    
    # If it's morning/night, default to studying/sleepy if happy
    if mood == "happy":
        if phase == "mañana":
            mood = "studying"
        elif phase == "noche":
            mood = "sleepy"

    mood_set = DIALOGUE_LINES.get(mood, DIALOGUE_LINES["happy"])
    base = random.choice(mood_set)
    return base 


def choose_quest(day_count=1):
    return QUESTS[(day_count - 1) % len(QUESTS)]


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/game-config")
def api_game_config():
    response = jsonify({
        "dailyReward": DAILY_REWARD,
        "gameItems": GAME_ITEMS,
        "dialogue": choose_dialogue(),
        "quest": choose_quest(),
        "initialStatus": {
            "hunger": 85,
            "fun": 80,
            "energy": 90,
            "affection": 95,
        },
    })
    return no_cache(response)


@app.route("/api/dialogue")
def api_dialogue():
    mood = request.args.get("mood", "happy")
    hour_param = request.args.get("hour")
    try:
        hour = int(hour_param) if hour_param else None
    except ValueError:
        hour = None
    response = jsonify({
        "dialogue": choose_dialogue(mood=mood, hour=hour),
        "mood": mood,
    })
    return no_cache(response)


@app.route("/api/reward")
def api_reward():
    return jsonify({
        "coins": DAILY_REWARD,
        "message": "¡Recompensa diaria lista! Yogui te entrega Yogui-Coins para tu día."
    })


@app.route("/api/purchase", methods=["POST"])
def api_purchase():
    payload = request.get_json(silent=True) or {}
    item_id = payload.get("itemId")
    item = next((entry for entry in GAME_ITEMS if entry["id"] == item_id), None)
    if not item:
        return jsonify({"success": False, "message": "Artículo no encontrado."}), 400
    return jsonify({
        "success": True,
        "item": item,
        "message": f"Compra exitosa: {item['name']}"
    })


@app.route("/favicon.ico")
def favicon():
    return "", 204


@app.route("/api/items-debug")
def api_items_debug():
    """Debug route: shows all loaded items. Visit /api/items-debug to verify."""
    response = jsonify({
        "total_items": len(GAME_ITEMS),
        "food_items": [i["name"] for i in GAME_ITEMS if i["type"] == "food"],
        "clothes_items": [i["name"] for i in GAME_ITEMS if i["type"] == "clothes"],
    })
    return no_cache(response)


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port)
