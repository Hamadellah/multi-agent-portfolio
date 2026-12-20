import React from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/archivo/wght.css';
import '@fontsource-variable/instrument-sans/wght.css';
import '@fontsource-variable/jetbrains-mono/wght.css';
import '@fontsource/caveat-brush/latin-400.css';
import 'lenis/dist/lenis.css';
import './style.css';
import { App } from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
