import { defineConfig } from 'vite';
import angular from '@analogjs/vite-plugin-angular';

export default defineConfig({
  plugins: [angular()],
  server: {
    host: true, // allows external access
    allowedHosts: [
      'eb15389e77e5.ngrok-free.app ', // your ngrok domain
    ],
    port: 4200, // or your Angular port
  },
});
