#!/usr/bin/env python3
import os
from PIL import Image, ImageDraw, ImageFont

def create_icon(size, filename):
    # Create image with transparent background
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # Dark background circle
    margin = size // 8
    draw.ellipse([margin, margin, size-margin, size-margin], 
                fill=(26, 26, 26, 255), outline=(255, 215, 0, 255), width=max(1, size//32))
    
    # Dollar sign
    font_size = int(size * 0.5)
    try:
        font = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", font_size)
    except:
        font = ImageFont.load_default()
    
    # Get text dimensions
    bbox = draw.textbbox((0, 0), "$", font=font)
    text_width = bbox[2] - bbox[0]
    text_height = bbox[3] - bbox[1]
    
    # Center the text
    x = (size - text_width) // 2
    y = (size - text_height) // 2 - font_size // 8
    
    # Draw dollar sign in gold
    draw.text((x, y), "$", fill=(255, 215, 0, 255), font=font)
    
    # Save
    img.save(filename, "PNG")
    print(f"Created {filename}")

# Create icons directory
os.makedirs('icons', exist_ok=True)

# Create all required sizes
create_icon(16, 'icons/icon16.png')
create_icon(48, 'icons/icon48.png')
create_icon(128, 'icons/icon128.png')

print("All icons created successfully!")
