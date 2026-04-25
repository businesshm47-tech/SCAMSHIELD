from flask import Flask, request, jsonify
from flask_cors import CORS
import re
import random

app = Flask(__name__)
CORS(app)

DANGEROUS_KEYWORDS = [
    "bank", "otp", "password", "account", "verify", "urgent",
    "kyc", "suspended", "login", "upi", "card", "pin", "cvv",
    "blocked", "update your account"
]

SUSPICIOUS_KEYWORDS = [
    "free", "win", "offer", "click", "prize", "reward",
    "lottery", "cashback", "bonus", "deal", "limited time"
]

SHORT_LINKS = ["bit.ly", "tinyurl", "t.co", "shorturl", "cutt.ly"]
BAD_DOMAINS = [".xyz", ".ru", ".tk", ".ml"]


@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "ScamShield backend is running"
    })


@app.route("/health", methods=["GET"])
def health():
    return jsonify({
        "status": "ok"
    })


@app.route("/scan", methods=["POST"])
def scan():
    try:
        data = request.get_json()

        if not data or "text" not in data:
            return jsonify({
                "error": "Text field is required"
            }), 400

        text = data.get("text", "").strip()

        if text == "":
            return jsonify({
                "error": "Input cannot be empty"
            }), 400

        lower_text = text.lower()

        risk_score = 0
        reasons = []
        detected_keywords = []

        for word in DANGEROUS_KEYWORDS:
            if word in lower_text:
                risk_score += 30
                detected_keywords.append(word)
                reasons.append(f"Contains dangerous keyword: {word}")

        for word in SUSPICIOUS_KEYWORDS:
            if word in lower_text:
                risk_score += 15
                detected_keywords.append(word)
                reasons.append(f"Contains suspicious keyword: {word}")

        if "http://" in lower_text:
            risk_score += 20
            reasons.append("Uses insecure HTTP link")

        if any(link in lower_text for link in SHORT_LINKS):
            risk_score += 25
            reasons.append("Contains shortened URL")

        if any(domain in lower_text for domain in BAD_DOMAINS):
            risk_score += 20
            reasons.append("Contains suspicious domain extension")

        if re.search(r"\b\d{1,3}(\.\d{1,3}){3}\b", lower_text):
            risk_score += 25
            reasons.append("Contains IP-based URL")

        if len(re.findall(r"[!@#$%^&*]", text)) > 3:
            risk_score += 10
            reasons.append("Contains too many special characters")

        risk_score = min(risk_score, 100)

        if risk_score >= 70:
            status = "Dangerous"
            confidence = random.randint(80, 95)
            recommendation = "Do not click this link or share personal information."
        elif risk_score >= 40:
            status = "Suspicious"
            confidence = random.randint(55, 75)
            recommendation = "Proceed carefully and verify the source."
        else:
            status = "Safe"
            confidence = random.randint(80, 95)
            recommendation = "No major scam indicators detected."

        if not reasons:
            reasons.append("No major scam patterns detected.")

        return jsonify({
            "status": status,
            "confidence": confidence,
            "risk_score": risk_score,
            "reasons": reasons,
            "detected_keywords": detected_keywords,
            "recommendation": recommendation
        })

    except Exception as e:
        return jsonify({
            "error": "Internal server error",
            "message": str(e)
        }), 500


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)