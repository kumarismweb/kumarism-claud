from pathlib import Path
from rembg import remove, new_session
from PIL import Image
import io

source = Path("public/images/wordpress/2040/12/97cf515463732c8f29d9b479572bcb23.jpg")
target = Path("public/images/uploads/kumagoro-transparent.png")
original = Image.open(source).convert("RGB")
session = new_session("isnet-general-use")
result = remove(original, session=session, alpha_matting=True,
                alpha_matting_foreground_threshold=240,
                alpha_matting_background_threshold=10,
                alpha_matting_erode_size=10)
if not isinstance(result, Image.Image):
    result = Image.open(io.BytesIO(result))
result = result.convert("RGBA")
alpha = result.getchannel("A")
bbox = alpha.getbbox()
if not bbox:
    raise RuntimeError("Background removal produced an empty image")
result = result.crop(bbox)
# Add a small transparent margin so the mascot does not touch the favicon edge.
pad = max(12, round(max(result.size) * 0.035))
canvas = Image.new("RGBA", (result.width + 2 * pad, result.height + 2 * pad), (0, 0, 0, 0))
canvas.alpha_composite(result, (pad, pad))
canvas.save(target, optimize=True)
print(f"Created {target}: {canvas.size}, alpha extrema={canvas.getchannel('A').getextrema()}")
