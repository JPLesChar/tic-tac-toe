const CACHE_NAME = "tic-tac-toe-v1";

const FILES_TO_CACHE = [
    "./",
    "./index.html",
    "./style.css",
    "./script.js",
    "./manifest.json"
];

self.addEventListener("install", (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                console.log("Caching files");
                return cache.addAll(FILES_TO_CACHE);
            })
    );
});
