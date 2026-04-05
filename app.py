from flask import Flask, render_template, request, send_file
import os

app = Flask(__name__)

UPLOAD_FOLDER = "uploads"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)


# =========================
# IMAGE → AUDIO (REAL Robot36)
# =========================
@app.route("/image-to-audio", methods=["POST"])
def image_to_audio():
    from pysstv.color import Robot36
    from PIL import Image

    file = request.files["file"]

    input_path = os.path.join(UPLOAD_FOLDER, "input.png")
    file.save(input_path)

    # Force correct format
    img = Image.open(input_path).convert("RGB").resize((320, 240))

    sstv = Robot36(img, 44100, 16)

    output_path = os.path.join(UPLOAD_FOLDER, "output.wav")

    with open(output_path, "wb") as f:
        sstv.write_wav(f)

    return send_file(output_path, mimetype="audio/wav")


# =========================
# HOME
# =========================
@app.route("/")
def index():
    return render_template("index.html")


if __name__ == "__main__":
    app.run(debug=True)