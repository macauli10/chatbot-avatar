from PIL import Image, ImageDraw, ImageFont
import os

# Criar pasta se não existir

# Avatar 1: Idle (neutro)
img1 = Image.new('RGBA', (200, 200), (255, 255, 255, 0))
draw1 = ImageDraw.Draw(img1)
# Desenhar rosto
draw1.ellipse([50, 50, 150, 150], fill=(76, 201, 240), outline=(255, 255, 255, 128), width=3)
# Olhos
draw1.ellipse([80, 90, 95, 105], fill=(255, 255, 255))
draw1.ellipse([105, 90, 120, 105], fill=(255, 255, 255))
# Boca (sorriso)
draw1.arc([80, 100, 140, 140], 0, 180, fill=(255, 255, 255), width=3)
img1.save('idle.png')

# Avatar 2: Thinking (pensando)
img2 = Image.new('RGBA', (200, 200), (255, 255, 255, 0))
draw2 = ImageDraw.Draw(img2)
draw2.ellipse([50, 50, 150, 150], fill=(255, 186, 8), outline=(255, 255, 255, 128), width=3)
# Olhos (fechados pensando)
draw2.line([85, 100, 95, 95], fill=(255, 255, 255), width=3)
draw2.line([115, 100, 125, 95], fill=(255, 255, 255), width=3)
# Interrogação
draw2.text((100, 130), "?", fill=(255, 255, 255), font=ImageFont.load_default())
img2.save('thinking.png')

# Avatar 3: Speaking (falando)
img3 = Image.new('RGBA', (200, 200), (255, 255, 255, 0))
draw3 = ImageDraw.Draw(img3)
draw3.ellipse([50, 50, 150, 150], fill=(247, 37, 133), outline=(255, 255, 255, 128), width=3)
# Olhos abertos
draw3.ellipse([80, 90, 95, 105], fill=(255, 255, 255))
draw3.ellipse([105, 90, 120, 105], fill=(255, 255, 255))
# Boca aberta
draw3.ellipse([90, 110, 130, 140], fill=(255, 255, 255))
img3.save('speaking.png')

print("Avatares criados com sucesso!")