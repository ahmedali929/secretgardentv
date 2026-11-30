from pathlib import Path
import subprocess

originals = Path("assets/images/events")
exports = originals
destination = originals / "web"

photos = {
    "hero": originals / (
        "7606ECB3-B668-4AAF-869B-FAF91B911D5D_1_201_a.jpeg"
    ),
    "program-1": exports / "program-1.jpg",
    "program-2": exports / "program-2.jpg",
    "program-3": exports / "program-3.jpg",
    "program-4": exports / "program-4.jpg",
    "gallery-1": originals / (
        "3B7222D6-27C2-4C72-99A3-170779929BEB_1_201_a.jpeg"
    ),
    "gallery-2": originals / (
        "64C28311-54D3-4682-8154-5CFB6413F857_1_201_a.jpeg"
    ),
    "gallery-3": exports / "gallery-3.jpg",
}

missing = [str(path) for path in photos.values() if not path.is_file()]
if missing:
    raise SystemExit(
        "Export these photos before continuing:\n" + "\n".join(missing)
    )

destination.mkdir(parents=True, exist_ok=True)

for name, source in photos.items():
    widths = (640, 1280, 1920) if name == "hero" else (640, 1280)

    for width in widths:
        output = destination / f"{name}-{width}.jpg"

        subprocess.run(
            [
                "sips",
                "-s", "format", "jpeg",
                "-s", "formatOptions", "75",
                "--resampleWidth", str(width),
                str(source),
                "--out", str(output),
            ],
            check=True,
            stdout=subprocess.DEVNULL,
        )

        print(f"{output}: {output.stat().st_size // 1024} KB")