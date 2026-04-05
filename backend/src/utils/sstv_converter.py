import sys
from pysstv.color import Robot36
from PIL import Image

def main():
    if len(sys.argv) < 3:
        print("Usage: python sstv_converter.py <input_image_path> <output_wav_path>")
        sys.exit(1)

    input_path = sys.argv[1]
    output_path = sys.argv[2]

    try:
        # Load image, convert to RGB, and resize to Robot36 resolution (320x240)
        img = Image.open(input_path).convert("RGB").resize((320, 240))
        
        # Create SSTV encoder with 44100 sample rate and 16 bits
        sstv = Robot36(img, 44100, 16)
        
        # Save audio
        with open(output_path, "wb") as f:
            sstv.write_wav(f)
            
        print("SUCCESS")
    except Exception as e:
        print(f"ERROR: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()
