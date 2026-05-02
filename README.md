# 🎨 Mood Board Creator

A beautiful, responsive web application for creating mood boards with images, colors, and text notes. Built with Flask (Python backend), HTML5, CSS3, and vanilla JavaScript.

## ✨ Features

### Core Functionality
- **📤 Drag & Drop Image Upload** - Upload images by dragging and dropping or using the upload button
- **🎨 Color Swatches** - Pick colors with a hex color picker and add them to your board
- **✏️ Text Notes** - Add short captions, quotes, or annotations
- **🎯 Movable & Resizable Items** - Freely move and resize any item on the canvas
- **💾 Auto-Save** - Automatically saves your work to local storage
- **📥 Export as Image** - Download your mood board as a PNG file
- **🎭 Pre-made Templates** - Quick start with Dark Aesthetic, Nature, Futuristic, or Minimal themes

### UI/UX
- **🌙 Dark/Light Mode** - Toggle between dark and light themes (preference saved)
- **📱 Fully Responsive** - Works beautifully on desktop, tablet, and mobile
- **✨ Smooth Animations** - Polished interactions and transitions
- **🎨 Modern Aesthetic** - Clean design with soft shadows and rounded corners
- **📂 Recent Boards** - Easy access to recently saved mood boards
- **🔍 Image Search** - Search for images (requires Unsplash API key for full functionality)

## 🚀 Quick Start

### Prerequisites
- Python 3.8+
- pip (Python package installer)

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd design-generator
   ```

2. **Create a virtual environment** (recommended)
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Run the Flask app**
   ```bash
   python app.py
   ```

5. **Open in browser**
   - Navigate to `http://localhost:5000`
   - Start creating your first mood board!

## 📖 Usage

### Creating a Mood Board

1. **Start a New Board**
   - Click "✨ Create New Board" on the home page
   - Or open `/editor` directly

2. **Add Items**
   - **Images**: Click "📤 Upload" or drag-and-drop images onto the canvas
   - **Colors**: Pick a color, then click "🎨 Add Color"
   - **Text**: Type your note and click "✏️ Add Text" (or press Enter)

3. **Customize**
   - **Move**: Drag items around the canvas
   - **Resize**: Drag the circle handle in the bottom-right corner
   - **Delete**: Click the "✕" button or right-click → Delete
   - **Edit Text**: Double-click text items to edit

4. **Apply Templates**
   - Select a template from the dropdown to auto-populate color schemes
   - Perfect for quick inspiration!

5. **Save & Share**
   - Click "💾 Save Board" to save to local storage
   - Click "📥 Export as Image" to download as PNG
   - Access recent boards from the home page

### Board Title
- Click the title input in the navbar to rename your board
- Changes are auto-saved

### Theme Toggle
- Click the moon/sun icon in the navbar to switch between dark and light modes
- Your preference is remembered

## 🏗️ Project Structure

```
design-generator/
├── app.py                    # Flask application & API routes
├── requirements.txt          # Python dependencies
├── templates/
│   ├── index.html           # Home page
│   └── editor.html          # Editor page
└── static/
    ├── css/
    │   └── style.css        # All styles (responsive design)
    └── js/
        ├── app.js           # Shared utilities & theme management
        └── editor.js        # Editor functionality & drag-drop
```

## 🔧 API Endpoints

The Flask backend provides REST API endpoints for board management:

- `GET /` - Home page
- `GET /editor` - Editor page
- `GET /api/boards` - Get all saved boards
- `GET /api/boards/<id>` - Get specific board
- `GET /api/recent` - Get 10 most recent boards
- `POST /api/boards` - Save new or update board
- `DELETE /api/boards/<id>` - Delete board

## 🎨 Customization

### Colors & Theme
Edit the CSS variables in `static/css/style.css`:
```css
:root {
    --primary: #FF6B6B;
    --secondary: #4ECDC4;
    --accent: #FFE66D;
    /* ... etc */
}
```

### Add More Templates
Edit the `templates` object in `static/js/editor.js`:
```javascript
'my-template': {
    colors: ['#color1', '#color2', '#color3', '#color4']
}
```

### Image Search Integration
To enable Unsplash image search:
1. Get a free API key at [unsplash.com/oauth/applications](https://unsplash.com/oauth/applications)
2. Replace `YOUR_UNSPLASH_KEY` in `static/js/editor.js` with your actual key

## 💾 Data Storage

### Local Storage
- Boards are saved to browser's local storage
- Each board is stored as a JSON object with a unique ID
- Maximum storage limit varies by browser (typically 5-10MB)

### Server-Side Storage
- Currently disabled but can be enabled through Flask backend
- Uncomment routes in `app.py` and modify to save to filesystem or database

## 📱 Responsive Breakpoints

- **Desktop**: Full layout with sidebar
- **Tablet** (768px): Horizontal toolbar below navbar
- **Mobile** (480px): Optimized for touch interactions

## 🐛 Known Limitations

- Image search requires Unsplash API key (optional feature)
- Export may have rendering issues with very complex boards
- Local storage is browser/device-specific (not synced)
- Maximum items limited by browser performance

## 🚀 Future Enhancements

- [ ] User accounts & cloud storage
- [ ] Collaborative editing
- [ ] Sharing links for boards
- [ ] Built-in image filters
- [ ] More templates & presets
- [ ] Undo/Redo functionality
- [ ] Grid/snap-to-grid options
- [ ] AI-powered color suggestions
- [ ] Pinterest integration
- [ ] Mobile app (React Native/Flutter)

## 🤝 Contributing

Contributions are welcome! Please feel free to:
- Report bugs
- Suggest features
- Submit pull requests

## 📄 License

This project is open source and available under the MIT License.

## 🙏 Credits

- Built with [Flask](https://flask.palletsprojects.com/)
- Fonts: System stack for optimal performance
- Icons: Unicode emojis for universal compatibility
- Design inspiration: Modern web design trends

---

**Made with ❤️ for designers and creatives**

Questions? Create an issue or start a discussion!
