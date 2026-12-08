"""Local CataNet-Scratch screening demo."""

import json
import math
from pathlib import Path

import numpy as np
from flask import Flask, jsonify, request
from PIL import Image, UnidentifiedImageError
import torch
from torchvision import transforms as T

ROOT = Path(__file__).resolve().parent
MODEL_DIR = ROOT / "model"
MAX_IMAGE_BYTES = 10 * 1024 * 1024
MAX_IMAGE_PIXELS = 25_000_000
ALLOWED_FORMATS = {"JPEG", "PNG", "WEBP"}


class InvalidImage(ValueError):
    pass


# Match the validation preprocessing in the training notebook.
transform = T.Compose([
    T.Resize((224, 224)),
    T.ToTensor(),
    T.Normalize((0.485, 0.456, 0.406), (0.229, 0.224, 0.225)),
])


def preprocess(stream):
    try:
        with Image.open(stream) as image:
            if image.format not in ALLOWED_FORMATS:
                raise InvalidImage("Please upload a JPG, PNG, or WEBP image.")
            if image.width * image.height > MAX_IMAGE_PIXELS:
                raise InvalidImage("Image resolution is too large. Maximum is 25 megapixels.")
            rgb = image.convert("RGB")
    except (UnidentifiedImageError, Image.DecompressionBombError, OSError, SyntaxError) as exc:
        raise InvalidImage("The image could not be opened. Try a valid JPG, PNG, or WEBP file.") from exc

    foreground = np.asarray(rgb).max(axis=2) > 10
    rows = np.flatnonzero(foreground.any(axis=1))
    columns = np.flatnonzero(foreground.any(axis=0))
    if not rows.size:
        raise InvalidImage("The image has no usable non-black pixels.")
    bounds = (int(columns[0]), int(rows[0]), int(columns[-1]) + 1, int(rows[-1]) + 1)
    return transform(rgb.crop(bounds)).unsqueeze(0)


def create_app():
    with (MODEL_DIR / "demo_validation_metrics.json").open(encoding="utf-8") as file:
        metrics = json.load(file)
    threshold = float(metrics["threshold"])
    if metrics["architecture"] != "CataNet-Scratch" or not 0 < threshold < 1:
        raise ValueError("Invalid CataNet demo metrics file.")

    model = torch.jit.load(str(MODEL_DIR / "catanet_inference.ts"), map_location="cpu").eval()
    app = Flask(__name__, static_folder=str(ROOT / "dist"), static_url_path="")
    app.config["MAX_CONTENT_LENGTH"] = MAX_IMAGE_BYTES + 64 * 1024

    @app.get("/")
    def index():
        return app.send_static_file("index.html")

    @app.errorhandler(413)
    def file_too_large(_error):
        return jsonify(error="Image size must be 10 MB or less."), 413

    @app.post("/api/screen")
    def screen():
        upload = request.files.get("image")
        if upload is None or not upload.filename:
            return jsonify(error="Please upload a fundus image."), 400
        upload.stream.seek(0, 2)
        size = upload.stream.tell()
        upload.stream.seek(0)
        if size > MAX_IMAGE_BYTES:
            return file_too_large(None)
        try:
            image_tensor = preprocess(upload.stream)
        except InvalidImage as exc:
            return jsonify(error=str(exc)), 400

        with torch.inference_mode():
            score = model(image_tensor).softmax(dim=1)[0, 1].item()
        if not math.isfinite(score):
            app.logger.error("CataNet returned a nonfinite score.")
            return jsonify(error="CataNet could not score this image."), 500
        return jsonify(
            prediction="cataract_flagged" if score >= threshold else "below_threshold",
            score=score,
            threshold=threshold,
        )

    return app


if __name__ == "__main__":
    torch.set_num_threads(min(4, torch.get_num_threads()))
    create_app().run(host="127.0.0.1", port=8000)
