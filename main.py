from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pypdf import PdfReader, PdfWriter
from PIL import Image
from io import BytesIO
import os, re

app = FastAPI(title="CWITS Document Tools API", version="1.0.0")
origins=os.getenv("CWITS_ALLOWED_ORIGINS", "http://localhost:8069,http://127.0.0.1:5500,http://localhost:5500").split(',')
app.add_middleware(CORSMiddleware, allow_origins=[x.strip() for x in origins if x.strip()], allow_origin_regex=r"^(null|file://.*|http://127\\.0\\.0\\.1(:[0-9]+)?|http://localhost(:[0-9]+)?)$", allow_credentials=False, allow_methods=["GET","POST"], allow_headers=["*"])
MAX=25*1024*1024

def pdf_response(writer, name='cwits-result.pdf'):
    out=BytesIO(); writer.write(out); out.seek(0)
    return StreamingResponse(out, media_type='application/pdf', headers={'Content-Disposition':f'attachment; filename="{name}"'})
async def read_pdf(upload):
    data=await upload.read()
    if len(data)>MAX: raise HTTPException(413,'File is larger than 25 MB.')
    if not data.startswith(b'%PDF'): raise HTTPException(400,f'{upload.filename}: invalid PDF file.')
    try: return PdfReader(BytesIO(data), strict=False)
    except Exception: raise HTTPException(422,f'Cannot read {upload.filename}. It may be damaged or password protected.')
def pages_arg(value, total):
    # Accept 1,3-5,7; user-facing pages are 1-based.
    chosen=[]
    try:
        for part in value.split(','):
            part=part.strip()
            if '-' in part:
                a,b=[int(x.strip()) for x in part.split('-',1)]
                if a>b: a,b=b,a
                chosen.extend(range(a-1,b))
            elif part: chosen.append(int(part)-1)
    except: raise HTTPException(400,'Enter pages like 1,3-5,7.')
    if not chosen or any(i<0 or i>=total for i in chosen): raise HTTPException(400,f'Page numbers must be between 1 and {total}.')
    return chosen
@app.get('/health')
def health(): return {'status':'ok','service':'cwits-document-backend','version':'1.0.0'}
@app.post('/api/pdf/merge')
async def merge(files:list[UploadFile]=File(...)):
    if len(files)<2: raise HTTPException(400,'Select at least two PDF files.')
    w=PdfWriter()
    for f in files:
        r=await read_pdf(f)
        if r.is_encrypted: raise HTTPException(400,f'{f.filename} is password protected; unlock it first.')
        for p in r.pages: w.add_page(p)
    return pdf_response(w,'cwits-merged.pdf')
@app.post('/api/pdf/split')
async def split(file:UploadFile=File(...), pages:str=Form(...)):
    r=await read_pdf(file); ids=pages_arg(pages,len(r.pages)); w=PdfWriter()
    for i in ids: w.add_page(r.pages[i])
    return pdf_response(w,'cwits-split.pdf')
@app.post('/api/pdf/extract')
async def extract(file:UploadFile=File(...), pages:str=Form(...)):
    r=await read_pdf(file); w=PdfWriter()
    for i in pages_arg(pages,len(r.pages)): w.add_page(r.pages[i])
    return pdf_response(w,'cwits-extracted-pages.pdf')
@app.post('/api/pdf/remove')
async def remove(file:UploadFile=File(...), pages:str=Form(...)):
    r=await read_pdf(file); excluded=set(pages_arg(pages,len(r.pages))); w=PdfWriter()
    for i,p in enumerate(r.pages):
        if i not in excluded: w.add_page(p)
    if not w.pages: raise HTTPException(400,'You cannot remove every page.')
    return pdf_response(w,'cwits-pages-removed.pdf')
@app.post('/api/pdf/rotate')
async def rotate(file:UploadFile=File(...), degrees:int=Form(90), pages:str=Form('all')):
    r=await read_pdf(file); w=PdfWriter(); degrees=degrees%360
    if degrees not in (90,180,270): raise HTTPException(400,'Rotation must be 90, 180 or 270 degrees.')
    ids=set(range(len(r.pages))) if pages.strip().lower()=='all' else set(pages_arg(pages,len(r.pages)))
    for i,p in enumerate(r.pages):
        if i in ids: p.rotate(degrees)
        w.add_page(p)
    return pdf_response(w,'cwits-rotated.pdf')
@app.post('/api/pdf/organize')
async def organize(file:UploadFile=File(...), order:str=Form(...)):
    r=await read_pdf(file); ids=pages_arg(order,len(r.pages))
    if len(ids)!=len(r.pages) or set(ids)!=set(range(len(r.pages))): raise HTTPException(400,f'Enter every page exactly once, e.g. 3,1,2 (this file has {len(r.pages)} pages).')
    w=PdfWriter()
    for i in ids: w.add_page(r.pages[i])
    return pdf_response(w,'cwits-organized.pdf')
@app.post('/api/pdf/protect')
async def protect(file:UploadFile=File(...), password:str=Form(...)):
    if len(password)<4: raise HTTPException(400,'Use a password of at least 4 characters.')
    r=await read_pdf(file); w=PdfWriter(); w.append_pages_from_reader(r); w.encrypt(password)
    return pdf_response(w,'cwits-protected.pdf')
@app.post('/api/pdf/unlock')
async def unlock(file:UploadFile=File(...), password:str=Form(...)):
    r=await read_pdf(file)
    if r.is_encrypted and not r.decrypt(password): raise HTTPException(401,'Incorrect PDF password.')
    w=PdfWriter(); w.append_pages_from_reader(r)
    return pdf_response(w,'cwits-unlocked.pdf')
@app.post('/api/pdf/images-to-pdf')
async def images_to_pdf(files:list[UploadFile]=File(...)):
    if not files: raise HTTPException(400,'Choose one or more images.')
    imgs=[]
    for f in files:
        raw=await f.read()
        if len(raw)>MAX: raise HTTPException(413,'An image is larger than 25 MB.')
        try:
            im=Image.open(BytesIO(raw)).convert('RGB'); imgs.append(im)
        except: raise HTTPException(400,f'{f.filename} is not a supported image.')
    out=BytesIO(); imgs[0].save(out,format='PDF',save_all=True,append_images=imgs[1:],resolution=150); out.seek(0)
    return StreamingResponse(out,media_type='application/pdf',headers={'Content-Disposition':'attachment; filename="cwits-images.pdf"'})
@app.post('/api/pdf/compress')
async def compress(file:UploadFile=File(...)):
    r=await read_pdf(file); w=PdfWriter()
    for p in r.pages:
        try: p.compress_content_streams()
        except: pass
        w.add_page(p)
    # pypdf can optimize streams; image recompression is intentionally not claimed.
    return pdf_response(w,'cwits-optimized.pdf')


from pydantic import BaseModel
import httpx

class TranslationRequest(BaseModel):
    text: str
    source: str
    target: str

@app.post("/api/translate")
async def translate_text(payload: TranslationRequest):
    text = payload.text.strip()
    if not text:
        raise HTTPException(400, "Please provide text to translate.")
    if len(text) > 4500:
        raise HTTPException(413, "For this free translation service, keep each request under 4,500 characters.")
    if payload.source == payload.target:
        return {"translated_text": text, "source": payload.source, "target": payload.target}
    try:
        async with httpx.AsyncClient(timeout=25.0, follow_redirects=True) as client:
            response = await client.get(
                "https://api.mymemory.translated.net/get",
                params={"q": text, "langpair": f"{payload.source}|{payload.target}"}
            )
        response.raise_for_status()
        result = response.json()
        translated = result.get("responseData", {}).get("translatedText")
        if not translated:
            raise ValueError("No translated text was returned.")
        return {"translated_text": translated, "source": payload.source, "target": payload.target}
    except httpx.HTTPError:
        raise HTTPException(502, "The translation provider could not be reached. Check your internet connection and try again.")
    except Exception as exc:
        raise HTTPException(502, f"Translation is temporarily unavailable: {str(exc)}")
