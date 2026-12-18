# My Game Hub

A static GitHub Pages arcade containing:
- `index.html` — searchable game library
- `chess.html` — full-rule chess, a browser-based minimax AI, and peer-to-peer online multiplayer
- `games/` — the six existing HTML game files included in this collection

## Publish on GitHub Pages

1. Create a new GitHub repository (or open the repository you want to use).
2. Upload **all files and folders** from this project. Keep the `games` folder and its contents in place.
3. In the repository, open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Choose your main branch and the `/ (root)` folder, then save.
6. Open the Pages URL GitHub gives you. The homepage is `index.html`.

## Chess multiplayer

- Open Chess and choose **Create game ID**.
- Send the displayed ID to your friend.
- Your friend opens the same site, pastes the ID under **Join a friend's game**, and clicks **Join game**.
- The host plays White and the guest plays Black. Moves are sent directly between browsers using PeerJS/WebRTC, with PeerJS's public signaling service used to establish the connection.
- Both players need an internet connection. If a school/work network blocks peer connections, multiplayer may not connect; the AI mode still works locally.

The chess page loads chess.js and PeerJS from public CDNs, so those services must be reachable. The game files themselves are hosted by GitHub Pages.

## Add another HTML game

1. Put the file in `games/`, for example `games/my-new-game.html`.
2. Add another `<article class="card" ...>` inside the `#games` element in `index.html` and link its Play button to `games/my-new-game.html`.
