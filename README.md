# HELIOS Portfolio

A cinematic, interactive portfolio website built with Next.js, React Three Fiber, and GSAP.

## Features

- **Cinematic Loading Screen**: Neon-green circular progress ring with percentage counter
- **Interactive 3D Vortex**: 8,000 particle galaxy system responding to mouse movement
- **Bloom Post-Processing**: Radioactive neon glow effects on particles and text
- **Constellation Network Menu**: 5 interactive orbital nodes (DIAGNOSIS, SYSTEM, OUTCOME, CONSOLE, DISCOVERY)
- **Case Study Template**: Split-screen layout with animated terrain wave visualization
- **GSAP ScrollTrigger**: Smooth scroll-triggered animations
- **Lenis Smooth Scrolling**: Buttery smooth scroll experience
- **Fully Responsive**: Optimized for desktop and mobile

## Tech Stack

- Next.js 15
- React 19
- TypeScript
- Tailwind CSS
- @react-three/fiber & @react-three/postprocessing
- Three.js
- Framer Motion
- GSAP + ScrollTrigger
- Lenis

## Getting Started

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build
```

Open [http://localhost:3000](http://localhost:3000) to view the site.

## Project Structure

```
helios-portfolio/
├── app/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── LoadingScreen.tsx
│   ├── Navbar.tsx
│   ├── HeroSection.tsx
│   ├── VortexScene.tsx
│   ├── NetworkSection.tsx
│   ├── ConstellationScene.tsx
│   ├── CaseStudySection.tsx
│   ├── AboutSection.tsx
│   ├── Starfield.tsx
│   └── TerrainWave.tsx
├── lib/
│   ├── data.ts
│   └── hooks.ts
└── package.json
```

## Performance Optimizations

- Buffer geometries for particle systems
- DPR capping ([1, 2]) for canvas rendering
- Optimized 2D canvas starfield (not WebGL)
- GSAP context cleanup on unmount
- Lenis smooth scroll with syncTouch for mobile

## Credits

Designed and developed by **Mohammed Awais Hussain A**
- Email: mdawaisah@gmail.com
- LinkedIn: linkedin.com/in/mohammed-awais-hussain
- GitHub: github.com/Awais-17
