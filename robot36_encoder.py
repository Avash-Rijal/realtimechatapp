from pysstv.color import Robot36
from PIL import Image

# Load image
img = Image.open("uploads/avash.jpg").resize((320, 240))

# Create SSTV encoder
sstv = Robot36(img, 44100, 16)

# Save audio
with open("output.wav", "wb") as f:
    sstv.write_wav(f)

print("Robot36 audio generated: output.wav")