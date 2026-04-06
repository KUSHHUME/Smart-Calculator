# backend/app.py

from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
from calculator import calculate

app = Flask(__name__, static_folder='statics', static_url_path='/')
CORS(app)

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/calculate", methods=["POST"])
def calculate_result():
    data = request.json

    num1 = float(data.get("num1"))
    num2 = float(data.get("num2"))
    operation = data.get("operation")

    result = calculate(num1, num2, operation)

    return jsonify({"result": result})

if __name__ == "__main__":
    app.run(debug=True)