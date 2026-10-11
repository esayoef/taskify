// Server lokal untuk dev. Di Vercel, entry-nya api/index.js.
import { createApp } from './app.js';

const port = process.env.PORT || 3001;
createApp().listen(port, () => console.log(`API jalan di http://localhost:${port}`));
