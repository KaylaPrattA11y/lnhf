import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import icon from 'astro-icon';
import astroPassword from 'astro-password';
import netlify from '@astrojs/netlify';

export default defineConfig({
  site: 'https://lowernotleyhallfarm.com/',
  integrations: [
    react(), 
    mdx(), 
    sitemap(), 
    icon(),
    astroPassword({
      password: process.env.WEDDING_QUESTIONNAIRE_PASSWORD || 'changeme',
      paths: '/wedding-questionnaire/[...path]',
      auth: {
        path: '/wedding-questionnaire/login/',
        customLoginPage: true
      },
      maxAge: 172800, // 48 hours
    }),
  ],
  output: 'static',
  adapter: netlify(),
  trailingSlash: 'always',
  vite: {
  optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', '@tanstack/react-table'],
    },
  },
  image: {
    // Enable built-in image optimization
    domains: ['lowernotleyhallfarm.com', 'www.lowernotleyhallfarm.com', 'lowernotleyhallfarm.netlify.app', 'www.lowernotleyhallfarm.netlify.app' ],
  },
});