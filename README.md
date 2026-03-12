# Flappy Kiro

A browser-based Flappy Bird clone featuring Ghosty the ghost. Navigate through randomly positioned walls by pressing the spacebar.

## Game Features

- Simple one-button controls (spacebar)
- Pixel-perfect collision detection
- Score tracking (session-only)
- Sound effects (jump and game over)
- Auto-restart after game over
- Responsive canvas rendering

## File Structure

```
/aidlc-workshop/
├── index.html          - Main HTML page
├── game.js             - Complete game logic
├── style.css           - Minimal styling
├── .htaccess           - Apache security headers
├── nginx.conf.example  - Nginx security headers example
├── assets/
│   ├── ghosty.png      - Player sprite
│   ├── jump.wav        - Jump sound effect
│   └── game_over.wav   - Game over sound effect
└── README.md           - This file
```

## Deployment Instructions

### Requirements

- Web server (Apache, Nginx, or any static file server)
- HTTPS enabled (required for security headers)
- Modern web browser (Chrome, Firefox, Safari, Edge - latest versions)

### Apache Deployment

1. Copy all files to your web server document root
2. Ensure `.htaccess` file is present and `mod_headers` is enabled
3. Verify HTTPS is configured
4. Access via `https://yourdomain.com/`

### Nginx Deployment

1. Copy all files to your web server document root
2. Copy security headers from `nginx.conf.example` to your nginx configuration
3. Customize domain name and paths in the configuration
4. Reload Nginx: `sudo nginx -s reload`
5. Access via `https://yourdomain.com/`

### Local Testing

For local development without HTTPS:

```bash
# Python 3
python3 -m http.server 8000

# Node.js
npx http-server -p 8000

# PHP
php -S localhost:8000
```

**Note**: Security headers require HTTPS in production. Local testing can skip HTTPS.

## Security Headers (SECURITY-04 Compliance)

The following HTTP security headers are **REQUIRED** for production deployment:

- `Content-Security-Policy`: Restricts resource loading to same origin
- `Strict-Transport-Security`: Enforces HTTPS connections
- `X-Content-Type-Options`: Prevents MIME type sniffing
- `X-Frame-Options`: Prevents clickjacking
- `Referrer-Policy`: Controls referrer information

These headers are configured in:
- `.htaccess` for Apache servers
- `nginx.conf.example` for Nginx servers

## Browser Compatibility

**Supported Browsers**:
- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

**Required APIs**:
- HTML5 Canvas 2D Context
- requestAnimationFrame
- HTML5 Audio or Web Audio API
- Keyboard Events API

## Game Controls

- **Spacebar**: Jump (during gameplay) / Start game / Restart (auto after 2 seconds)

## Game Mechanics

- **Gravity**: 0.3 pixels/frame²
- **Jump Strength**: -6 pixels/frame
- **Wall Speed**: 2 pixels/frame
- **Wall Spacing**: 200 pixels
- **Gap Size**: 100 pixels
- **Player Size**: 30x30 pixels
- **Target FPS**: 60 (minimum 30)

## Troubleshooting

### Game doesn't load
- Check browser console for errors
- Verify all files are in correct locations
- Ensure assets folder contains ghosty.png, jump.wav, game_over.wav

### No sound
- Check browser console for audio loading errors
- Verify audio files exist in assets/ folder
- Game continues without sound if audio fails

### Security headers not working
- Verify HTTPS is enabled
- Check web server configuration
- For Apache: Ensure `mod_headers` is enabled
- For Nginx: Verify headers are in server block

### Canvas not displaying
- Check browser supports HTML5 Canvas
- Verify canvas element exists in HTML
- Check browser console for JavaScript errors

## Development

No build process required. Edit files directly:

- `game.js` - All game logic
- `style.css` - Visual styling
- `index.html` - Page structure

Refresh browser to see changes.

## Performance

- Target: 60 FPS
- Minimum: 30 FPS
- Memory: < 50 MB
- Load time: < 1 second

## License

See LICENCE.md for license information.
