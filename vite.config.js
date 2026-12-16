import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
  build: {
    rollupOptions: {
      input: {
        main: "index.html",
        customize: "customize.html",
        room: "room.html",
        earthRoom: "My EARTH.html",
        entrance: "entrance.html",
        summit: "summit.html",
        britishHills: "british-hills.html",
      },
    },
  },
});

