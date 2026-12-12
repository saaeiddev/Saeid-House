# Saeid House

An interactive 3D dollhouse experience by Amir Saeid Dehghan.

Explore five miniature spaces:
- **Game Room** — a gaming setup, custom PC details, collectibles and soft toys.
- **Disco & Karaoke** — a mirrored disco ball, club lights, speakers, an LED dance floor and an original browser-generated beat.
- **Workspace** — a creative desk, laptop, bookshelf and warm details.
- **Bedroom** — a detailed platform bed, textured nightstand and warm bedside lighting.
- **Garage** — a mechanic workshop with a vehicle lift, rolling tool chest, workbench, tires and a red sports coupe.

## Experience

- Orbit the house by dragging; zoom with the mouse wheel or a pinch gesture.
- Select a room from the 3D house or the room navigation.
- Use **House Overview** to return to the full dollhouse.
- Music starts after a user interaction in the Disco & Karaoke room.
- Built with Three.js and detailed GLB models from Mint / Poly Haven. The referenced assets are published under CC0; the vehicle is a generic sports coupe, not a branded Porsche, BMW or Mercedes model.

## Model sources

The detailed GLB models used in the scene are from CC0 model pages:
- [Gaming desk](https://mint.gg/free-3d-models/gaming-desk), [gaming chair](https://mint.gg/free-3d-models/gaming-chair), [gaming PC tower](https://mint.gg/free-3d-models/gaming-pc-tower), [curved monitor](https://mint.gg/free-3d-models/curved-gaming-monitor), and [game console](https://mint.gg/free-3d-models/home-game-console).
- [Platform bed](https://mint.gg/free-3d-models/wooden-platform-bed), [drafting table](https://mint.gg/free-3d-models/drafting-table), [open laptop](https://mint.gg/free-3d-models/open-laptop-computer), [bookshelf](https://mint.gg/free-3d-models/worn-wooden-bookshelf), [nightstand](https://mint.gg/free-3d-models/blue-painted-nightstand), and [bedside lamp](https://mint.gg/free-3d-models/bedside-table-lamp).
- [DJ controller](https://mint.gg/free-3d-models/dj-controller), [mirrored disco ball](https://mint.gg/free-3d-models/mirrored-disco-ball), [bookshelf speakers](https://mint.gg/free-3d-models/bookshelf-speaker), [mechanic workshop](https://mint.gg/free-3d-models/car-mechanic-workshop), and [red sports car](https://mint.gg/free-3d-models/red-sports-car).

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
