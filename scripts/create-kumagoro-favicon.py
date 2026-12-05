from pathlib import Path
from PIL import Image, ImageDraw

source = Path("public/images/wordpress/2040/12/97cf515463732c8f29d9b479572bcb23.jpg")
target = Path("public/favicon.png")

image = Image.open(source).convert("RGB")
# Tight square crop around the mascot. The pale-blue disc remains as the
# favicon background; the white canvas and outer dark ring are excluded.
crop_size = 800
center_x, center_y = 612, 620
left = round(center_x - crop_size / 2)
top = round(center_y - crop_size / 2)
crop = image.crop((left, top, left + crop_size, top + crop_size)).resize(
    (512, 512), Image.Resampling.LANCZOS
)

# Use a solid brand-blue square and a circular mascot field. This keeps the
# icon legible at tiny sizes without fragile transparency segmentation.
canvas = Image.new("RGB", (512, 512), "#3288b8")
mask = Image.new("L", (512, 512), 0)
draw = ImageDraw.Draw(mask)
draw.ellipse((12, 12, 500, 500), fill=255)
canvas.paste(crop, (0, 0), mask)
canvas.save(target, format="PNG", optimize=True)
print(f"Created {target} ({canvas.size[0]}x{canvas.size[1]})")
