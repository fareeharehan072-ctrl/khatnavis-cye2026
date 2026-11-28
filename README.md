# KhatNavis — خط نویس
**Smart Urdu / Roman Urdu Legal & Official Application Drafter for Pakistani citizens**

A citizen types or speaks a problem in Roman Urdu or English (blocked bank account, broken street light, snatched or lost phone, NADRA delay, overbilling). KhatNavis drafts a formal Urdu darkhwast and a formal English application addressed to the right authority, with a document checklist, an escalation path and a print-ready A4 letter.

Built with plain HTML, CSS and JavaScript. No frameworks, no build tools.

## Project files
| File | Purpose |
|---|---|
| `index.html` | Page structure |
| `style.css` | Styling and A4 print layout |
| `app.js` | Drafting logic, voice input, AI calls, letter rendering |
| `features.js` | Guide, saved drafts, checklist, "Improve with AI", exports |
| `khatnavis.html` | Single-file version (all of the above in one file) |
| `start.bat` / `start.sh` | One-click local server for Windows / Mac and Linux |

## How to run

### Option 1: Hosted link (AI built in, no key needed)
Open the hosted page in Chrome or Edge. The AI is built in, so there is nothing to install or configure. Share the link from the publish card first so that other people can open it.

### Option 2: Run locally
1. Put all the files in one folder.
2. Install Python 3 from https://www.python.org/downloads. On Windows, tick **"Add python.exe to PATH"**.
3. **Windows:** double-click `start.bat`. **Mac/Linux:** run `sh start.sh` in Terminal.
4. Your browser opens `http://localhost:8000`. Keep the black window or Terminal open while you use the app.

Do not double-click `index.html`. Browsers block the microphone on files opened that way.

### AI in the local version
A local copy has no AI built in, and a page cannot include a free AI without a key.
- **Demo Mode (default):** instant drafts for 5 common cases (bank, municipal, police, utilities, NADRA). Anything else gets a basic draft built from the citizen's own words.
- **Gemini key (optional):** get a free key at https://aistudio.google.com/apikey, open "AI Engine" in the app and paste it. The key is stored only in your own browser. This lets the app write a tailored letter for any problem.

## How to use
1. Describe the problem: type, press **Speak**, or tap a sample case.
2. Keep **Auto-Detect** for the department, or pick one. Choose a tone.
3. Fill in your details. Tick **Remember me** to reuse them.
4. Press **Draft Application** (or Ctrl+Enter).
5. Review the readiness score, missing-fact chips, escalation path and attachment checklist.
6. Use **Improve with AI** to change the letter (firmer, shorter, add a detail). Edit any line directly on the paper.
7. Press **Print / PDF**, print two copies, and get the **Receiving Acknowledgement** slip stamped.

An Urdu and English guide is built into the app (the "How it Works" button).

## Features
- Roman Urdu and English input, plus voice input (Urdu or English)
- Urdu (Nastaliq) and English letters, with Urdu, English and side-by-side views
- Automatic department detection with the matching authority header
- Case readiness score and missing-fact prompts
- Escalation path and filing tips for each department
- Attachment checklist with progress bar
- "Improve with AI" quick edits
- Printable A4 letter with a receiving slip, plus Word export, copy, and Pakistan Citizen Portal summary
- Saved drafts and a Remember me profile, kept in the browser

## Voice input troubleshooting
- Use Chrome or Edge on a laptop. Brave and Firefox may not support it.
- Be online. The browser sends audio to its own speech service.
- Allow the microphone when the browser asks. If it was blocked, click the lock icon in the address bar and allow it.
- Run the app from `http://localhost` or the hosted link, not as a file.
- The error appears under the Speak button. If Urdu voice isn't supported, the app switches to English voice.

## Privacy
Drafts, profile and the optional API key are stored only in your browser's local storage. In the local version with a Gemini key, the text of the complaint is sent to Google's Gemini API to write the letter. On the hosted version, the text is sent to Claude to write the letter.

## Disclaimer
KhatNavis gives drafting guidance. It is not legal advice. Verify names, dates, authorities and legal references before submitting, and have the Urdu text checked by a fluent speaker for important applications.

## Team
Fareeha Rehan, Eman Ishtiaq, Nabiha Fatima, Amna Shahzad — Department of Computer Science, Data Science program.
