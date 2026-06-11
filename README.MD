# 🎬 Puppeteer Action Recorder

A lightweight, interactive **browser automation recorder** built with Puppeteer. It records user interactions (clicks, text input, and page navigation) in real-time and exports them as a clean JSON file for later playback or automation.

Developed by **@3aed.hf**

---

## ✨ Features

*  **Real-time Recording** – Captures clicks, text inputs, and page navigations instantly.
*  **Smart Selectors** – Generates reliable CSS selectors using a custom `getUniqueSelector` algorithm.
*  **Live Highlighting** – Visual overlay with selector preview while hovering over elements.
*  **Pause / Resume** – Control recording without restarting the session.
*  **Clean Floating UI** – Simple control panel with Record/Pause and Save & Stop actions.
*  **Rich Metadata** – Stores timestamps, URLs, selectors, element details, and human-readable descriptions.
*  **Visible Browser Mode** – Runs with headless mode disabled for natural user interaction.
*  **Navigation Tracking** – Automatically records page transitions and URL changes.
* **Self-Protection** – Ignores recorder UI interactions to prevent unwanted recordings.

---

## 📦 Installation

### Prerequisites

* Node.js 18+
* npm

### Install Dependencies

```bash
npm install puppeteer
```

---

## 🚀 Usage

### Start Recording

```bash
node recorder.js
```

Default start URL:

```text
https://indonesia.go.id
```

### Start with a Custom URL

```bash
node recorder.js --url https://example.com
```

### Save to a Custom Output File

```bash
node recorder.js --url https://example.com --output my-recording.json
```

### Show Help

```bash
node recorder.js --help
```

---

## 🎮 Recorder Controls

The recorder injects a floating control panel into the browser.

| Control        | Description                 |
| -------------- | --------------------------- |
| ▶️ Play        | Resume recording            |
| ⏸️ Pause       | Temporarily stop recording  |
| 💾 Save & Stop | Export JSON and end session |

---

## 📋 Recorded Action Format

Each recorded action follows this structure:

```json
{
  "action": "click",
  "description": "Clicked on button 'Login'",
  "selector": "button.btn-primary:nth-of-type(1)",
  "url": "https://example.com/login",
  "timestamp": 1736524800000,
  "elementDetails": {
    "tagName": "button",
    "id": "submit-btn",
    "className": "btn btn-primary",
    "innerText": "Login"
  }
}
```

### Input Action Example

```json
{
  "action": "input",
  "description": "Entered text into input field",
  "selector": "#email",
  "value": "user@example.com",
  "url": "https://example.com/login",
  "timestamp": 1736524805000
}
```

### Navigation Action Example

```json
{
  "action": "navigate",
  "description": "Navigated to https://example.com/dashboard",
  "url": "https://example.com/dashboard",
  "timestamp": 1736524810000
}
```

---

## 📁 Project Structure

```text
.
├── recorder.js          # Main recorder script
├── record.json          # Generated recording (default output)
└── README.md
```

---

## 🛠️ Technologies

* Puppeteer
* Node.js
* Vanilla JavaScript
* CSS Selectors
* Browser DOM APIs

---

## 🎯 Use Cases

### Browser Automation

Record actions and replay them later with Puppeteer.

### Test Generation

Quickly generate automation flows for QA testing.

### RPA (Robotic Process Automation)

Capture repetitive workflows and convert them into automation scripts.

### AI Training Datasets

Generate structured browser interaction datasets.

### Workflow Documentation

Document user journeys and business processes.

---

## 🔍 How It Works

1. Launches a visible Chromium browser.
2. Injects a lightweight recorder UI.
3. Monitors user interactions.
4. Generates unique selectors for target elements.
5. Stores actions with metadata.
6. Exports the session as JSON.

---

## 📝 Notes

* The recorder UI is automatically injected into every page.
* Recording continues across navigations and page reloads.
* Recorder controls are excluded from captured actions.
* Generated selectors aim to be stable but may require adjustment on highly dynamic websites.
* Complex SPAs (React, Vue, Angular) may require manual selector refinement.

---

## ⚠️ Limitations

Currently records:

* Clicks
* Text Input
* Page Navigation

Currently does not record:

* Drag & Drop
* Keyboard Shortcuts
* File Uploads
* Mouse Movement
* Browser Downloads

---

## 🤝 Contributing

Contributions, feature requests, and bug reports are welcome.

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Open a Pull Request

---

## 📄 License

MIT License

Feel free to use, modify, and distribute this project.

---

## 👨‍💻 Author

**3aed Hany**

Instagram: [@3aed.hf](https://www.instagram.com/3aed.hf/)


