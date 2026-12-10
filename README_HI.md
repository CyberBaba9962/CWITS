# CWITS Full Website – Local Development Package

## Run the website
1. Extract the ZIP folder.
2. Open `CWITS_Full_Website` and double-click `START_HERE_WINDOWS.bat`. The first run installs Python packages and may take a few minutes.
3. Keep the black terminal window open.
4. Open `index.html` in Chrome (or use VS Code Live Server).
5. PDF tools call the local API at `http://127.0.0.1:8000`. API docs: `http://127.0.0.1:8000/docs`.

## Implemented in this local package
- Merge PDF, Split PDF (selected pages into one output), Organize/reorder pages, Remove pages, Extract pages, JPG/PNG to PDF, Rotate pages, PDF content-stream optimization, password protect and unlock (with known password).
- 25 MB per-file limit. Keep your source files.

## Not yet production-ready / additional components required
- AI summarizer, translation, Q&A, voice and speech require a configured AI/speech provider and API billing.
- Office conversions require LibreOffice or another conversion service. PDF-to-image and OCR require a PDF renderer/OCR engine. True image recompression, digital signatures, secure redaction, form editing, repair, compare, PDF/A and advanced watermark/crop/page numbering are not included in this release.
- Enquiry form opens the visitor's email app; it does not store orders. Customer accounts, admin dashboard, payment, order tracking, spam protection and database workflows require server-side implementation.
- This is a local development build, not a public production deployment. Before launch configure HTTPS, authentication, upload limits, malware scanning, rate limits, privacy/retention, backups and server-side email.

## Odoo
The `odoo_addons` folder is a starter custom addon, not automatically installed. Odoo Online does not allow custom Python addons; Odoo.sh or self-hosted Odoo is needed for addon installation. The static site can be hosted separately and connected to Odoo after confirming hosting/version.

Contact: cyber9962@gmail.com

\n## Voice Studio (browser based)
- AI section now includes Text-to-Speech and Speech-to-Text browser demos.
- Open the site in current Chrome or Edge. Allow microphone permission for dictation.
- Available voice names/languages depend on installed Windows/browser voices.
- This is not a generative AI assistant; AI chat, summarization and premium neural voices still need a secure provider API.

\n## Multilingual Voice Translator
- AI/Voice section includes source and target language selectors, text translation, microphone dictation and translated speech playback.
- Supported language choices include Hindi, English, Bengali, Tamil, Telugu, Marathi, Gujarati, Punjabi, Urdu, Arabic, French, German, Spanish, Italian, Portuguese, Russian, Chinese, Japanese, Korean, Nepali, Indonesian and Turkish.
- Translation uses the MyMemory community translation endpoint through the local FastAPI backend; free service limits and language-pair availability apply. Do not send confidential text.
- To use it, install updated requirements (`pip install -r requirements.txt`) and restart `START_HERE_WINDOWS.bat`. Keep backend running.
- Browser/device must have a matching speech voice installed for spoken output. Microphone requires browser permission.
