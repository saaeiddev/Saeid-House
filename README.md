# Saeid House

An interactive 3D dollhouse experience by Amir Saeid Dehghan.

Explore four miniature spaces:
- **Game Room** — a gaming setup, custom PC details, collectibles and soft toys.
- **Disco & Karaoke** — a mirrored disco ball, club lights, speakers, an LED dance floor and an original browser-generated beat.
- **Workspace** — a creative desk, laptop, bookshelf and warm details.
- **Bedroom** — a layered bed, bedside furniture and soft lighting.

## Experience

- Orbit the house by dragging; zoom with the mouse wheel or a pinch gesture.
- Select a room from the 3D house or the room navigation.
- Use **House Overview** to return to the full dollhouse.
- Music starts after a user interaction in the Disco & Karaoke room.
- Built with Three.js and GLTF models from 3DAssets.dev. The referenced model library assets are published under CC0.

## Run locally

Serve the repository root over HTTP (ES modules are not designed to run from a `file://` URL):

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## GitHub Pages

In the repository, open **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save. The site entry point is `index.html`.

## Credits

Created by **Amir Saeid Dehghan**.
