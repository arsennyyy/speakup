import argparse
import json
import os
import re
from pathlib import Path

import numpy as np
import onnxruntime as ort
import soundfile as sf
import espeakng_loader
from kokoro_onnx import Kokoro
from kokoro_onnx.config import EspeakConfig


ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / ".download-cache"
MODELS = CACHE / "voice-models"
OUTPUT = ROOT / "assets" / "audio-neural"
ENGLISH_SPAN = re.compile(r"([a-z]+(?:[’'][a-z]+)*(?:[ -]+[a-z]+(?:[’'][a-z]+)*)*)", re.IGNORECASE | re.ASCII)


def english_voice(key):
    if key.startswith(("coffee-", "directions-", "airport-", "support-")) and not key.endswith("-sample"):
        return "am_michael"
    return "af_heart"


def master(samples, rate):
    samples = np.asarray(samples, dtype=np.float32)
    peak = float(np.max(np.abs(samples)))
    if peak < 0.008:
        raise ValueError("Speech clip is silent")
    audible = np.flatnonzero(np.abs(samples) > max(0.004, peak * 0.026))
    samples = samples[max(0, audible[0] - rate // 35):audible[-1] + rate // 10]
    rms = float(np.sqrt(np.mean(samples ** 2)))
    samples = samples * min(0.82 / peak, 0.121 / rms)
    fade = min(rate // 180, len(samples) // 2)
    samples[:fade] *= np.linspace(0, 1, fade)
    samples[-fade:] *= np.linspace(1, 0, fade)
    return np.pad(samples, (rate // 45, rate // 15))


def load_english():
    data_root = os.getenv("SPEAKUP_PHONEME_DATA")
    espeak = None
    if data_root:
        data_root = Path(data_root)
        espeak = EspeakConfig(data_path=str(data_root / "kokoro" / "espeak-ng-data"),
                             lib_path=espeakng_loader.get_library_path())
    opt = ort.SessionOptions()
    opt.intra_op_num_threads = 3
    opt.inter_op_num_threads = 1
    return Kokoro.from_session(
        ort.InferenceSession(str(MODELS / "kokoro.onnx"), opt, providers=["CPUExecutionProvider"]),
        str(MODELS / "voices.bin"),
        espeak_config=espeak,
    )


def load_russian():
    import torch

    torch.set_num_threads(4)
    with (MODELS / "v5_6_ru.pt").open("rb") as checkpoint:
        model = torch.package.PackageImporter(checkpoint).load_pickle("tts_models", "model")
    model.to(torch.device("cpu"))
    return model


def russian_audio(text, russian, get_english):
    rate = 48000
    parts = ENGLISH_SPAN.split(text)
    if len(parts) == 1:
        samples = russian.apply_tts(text=text, speaker="xenia", sample_rate=rate)
        return master(samples, rate), rate

    clips = []
    for index, part in enumerate(parts):
        part = part.strip()
        if not any(char.isalnum() for char in part):
            continue
        if index % 2:
            spoken = "ess" if part.lower() == "s" else part
            samples, source_rate = get_english().create(spoken, voice="af_heart", speed=1.0)
            samples = np.interp(np.arange(round(len(samples) * rate / source_rate)) * source_rate / rate,
                                np.arange(len(samples)), samples)
        else:
            samples = russian.apply_tts(text=part, speaker="xenia", sample_rate=rate)
        clips.append(master(samples, rate))

    return np.concatenate(clips), rate


def main():
    parser = argparse.ArgumentParser(description="Generate SpeakUp audio assets from the script manifest.")
    parser.add_argument("--language", choices=["en", "ru"])
    parser.add_argument("--output", type=Path, default=OUTPUT)
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    manifest = json.loads((CACHE / "lines.json").read_text(encoding="utf-8"))
    entries = [(key, lang, text) for key, (lang, text) in manifest.items()
               if args.language is None or lang == args.language]
    english = russian = None

    def get_english():
        nonlocal english
        if english is None:
            english = load_english()
        return english

    for index, (key, language, text) in enumerate(entries, 1):
        destination = args.output / f"{key}.wav"
        if destination.exists():
            continue
        if language == "en":
            samples, rate = get_english().create(text, voice=english_voice(key), speed=1.0)
            samples = master(samples, rate)
        else:
            if russian is None:
                russian = load_russian()
            samples, rate = russian_audio(text, russian, get_english)
        sf.write(destination, samples, rate, subtype="PCM_16")
        if index % 20 == 0:
            print(f"{index}/{len(entries)}", flush=True)
    print(f"Ready: {len(entries)} clips", flush=True)


if __name__ == "__main__":
    main()
