# Collector's Hub

A responsive React + TypeScript web app for collectors to browse marketplace listings, explore a community feed, and manage a personal collection.

## Features

- Marketplace with search, category filtering, condition filtering, and sorting
- Community feed with search, category filtering, likes, and saves
- My Collection with search, filtering, sorting, moving between collections, and removal
- Duplicate protection when adding items to the collection
- Helpful empty states and feedback toasts
- Local persistence for collection changes and theme preference

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
3. Open the local Vite URL shown in the terminal.

## Libraries used

- React
- TypeScript
- React Router DOM
- Vite

## Assumptions

- The app uses mock data and local component state rather than a backend.
- Images are loaded from public remote sources for a polished demo experience.

## Additional features implemented

- Responsive layout for mobile, tablet, and desktop screens
- Persistent feedback messages for actions like adding, liking, saving, and moving items
- Empty states for searches and empty collections
