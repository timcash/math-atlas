"""Bind 16 Bloodshot stills into a two-panel book with a question per spread."""
from pathlib import Path
from reportlab.pdfgen.canvas import Canvas
from zipfile import ZipFile,ZIP_STORED
import re
base=Path("build/span-film")
panels=sorted((base/"panels").glob("f*.png"),key=lambda p:int(p.stem[1:]))
source=Path("films/span/main.blood").read_text()
titles=re.findall(r'=>"([^"]+)"',source.split("priv fn caption")[0])
assert len(panels)==len(titles)==16
prompts=[
    "Nine dots. How many spaces separate the first dot from the last?",
    "If one space takes five seconds, when will the torch reach the middle?",
    "Where could the strip move if both ends have to stay down?",
    "Which layer gets a head start when the torch passes overhead?",
    "Where would you put one more pair of pads to stop the middle lifting?",
    "With the middle held down, where can the largest gap move?",
    "Does halving the distance between pads always halve the largest gap?",
    "Try the same pass with a different spacing in the clamp lab.",
]
c=Canvas(str(base/'Between-the-Clamps.pdf'),pagesize=(576,740))
c.setTitle('Between the clamps')
c.setAuthor('Math Atlas')
with ZipFile(base/'Clamp-panels.zip','w',ZIP_STORED) as z:
    for i,(frame,title) in enumerate(zip(panels,titles)):
        z.write(frame,f'{i+1:02d} - {title}.png')
        if i%2==0:
            c.bookmarkPage(str(i))
            c.addOutlineEntry(title,str(i))
            c.setFillColorRGB(.033,.033,.036)
            c.rect(0,0,576,740,stroke=0,fill=1)
        c.drawImage(str(frame),0,416 if i%2==0 else 85,576,324)
        if i%2==0: continue
        c.setFont('Helvetica',10)
        c.setFillColorRGB(1,.25,.28)
        c.drawString(25,58,f'MATH ATLAS     /     BETWEEN THE CLAMPS')
        c.drawRightString(551,58,f'{i//2+1}   /   8')
        c.setFont('Helvetica',12.5)
        c.setFillColorRGB(.965,.95,.92)
        assert c.stringWidth(prompts[i//2],'Helvetica',12.5)<526
        c.drawString(25,33,prompts[i//2])
        c.linkURL('https://timcash.github.io/#clamps' if i==15 else 'https://timcash.github.io/#video-37',(20,17,556,75))
        c.showPage()
c.save()
