from flask import Flask, render_template, jsonify, request
import random
import os

app = Flask(__name__)
RESULTS_DIR = "tests"
os.makedirs(RESULTS_DIR, exist_ok=True)


# ===== Генерация случайных данных =====
def generate_digits():
    return [str(random.randint(0, 9)) for _ in range(10)]


def generate_pictos():
    icons = ["🐶", "🐱", "🐭", "🐹", "🦊", "🐻"]
    count = random.randint(20, 80)
    return [random.choice(icons) for _ in range(count)]


# ===== Главная страница =====
@app.route("/")
def index():
    return render_template("index.html")


# ===== API для цифр =====
@app.route("/digits")
def digits():
    return jsonify({
        "digits": generate_digits(),
        "font": random.choice(["Arial", "Courier New", "Times New Roman"])
    })


# ===== API для пиктограмм =====
@app.route("/pictos")
def pictos():
    picto_list = generate_pictos()
    return jsonify({
        "pictos": picto_list,
        "count": len(picto_list)
    })


# ===== API для случайной цифры =====
@app.route("/random_digit")
def random_digit():
    return jsonify({
        "digit": str(random.randint(0, 9))
    })


# ===== Приём и сохранение результатов =====
@app.route("/submit_results", methods=["POST"])
def submit_results():
    data = request.json
    print("Результаты пользователя:", data)

    user_name = data.get("userName", "user")
    txt_content = data.get("txtContent", "")

    # Сделаем имя файла безопасным
    safe_name = "".join(c for c in user_name if c.isalnum() or c in "_-")
    file_path = os.path.join(RESULTS_DIR, f"{safe_name}.txt")

    # Сохраняем в файл
    with open(file_path, "w", encoding="utf-8") as f:
        f.write(txt_content)

    return jsonify({"status": "ok", "message": "Результаты сохранены на сервере"})


# ===== Запуск сервера =====
if __name__ == "__main__":
    app.run(debug=True)
