# The Automotive Atlas | The Mechanical Archive

An interactive, time-based globe of vehicle factories, parts plants and the relationships between them. Version 5 includes touch navigation and 22 connection stories.

## Self-hosting

Serve the contents of `dist/` from any static web server. Set the publish directory to `dist` and leave the build command blank. No backend, dependencies, API keys or ChatGPT login are required. Keep filenames and subdirectories intact.

For a local preview, run `python3 -m http.server 8080 --bind 127.0.0.1 --directory dist` from the repository root and open http://127.0.0.1:8080/. Use HTTPS for production to support browser sharing. Test the line key, a connection story and Back after deployment.

## Maintenance

- Edit the unbundled HTML, CSS and JavaScript directly in dist. The script order in index.html matters.
- Globe rendering and input live in earth.js. Reader controls are in reader.js and navigation.js.
- When changing stories.js, keep the category array in navigation.js aligned to the same order.
- Keep site IDs stable across the data, images and research records.
- The collection is curated. See the in-app citations and dist/font-license.txt for source and license information. Third-party assets retain their respective rights.

Exported from Atlas v5, source commit b6b9f2e1d5a38a457e4f45cb3f129f7c8432a14a.
