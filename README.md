# Gradient Background Generator

A powerful Next.js application for creating stunning SVG gradient backgrounds with real-time preview, interactive color wheel, and AI-powered color recommendations.

## Features

- **Real-time Preview**: See your gradient backgrounds update instantly as you modify colors
- **Interactive Color Wheel**: Select colors visually on a color wheel with dual-point selection
- **Dual Selection Modes**:
  - **Free Selection Mode**: Manually select two colors on the color wheel for complete control
  - **Recommendation Mode**: AI-powered color harmony recommendations based on color theory
- **Color Harmony Algorithms**:
  - **Complementary**: Colors opposite on the color wheel for strong contrast
  - **Analogous**: Adjacent colors for harmonious blends
  - **Triadic**: Equally spaced three-color schemes for balanced richness
  - **Split Complementary**: A color with the two adjacent to its complement
  - **Tetradic**: Four colors forming a rectangle on the color wheel
  - **Monochromatic**: Same hue with varying lightness for elegant simplicity
- **Preset Templates**: Choose from professionally designed color combinations
- **API Integration**: Generate gradients programmatically via REST API
- **SVG Export**: Download your creations as high-quality SVG files
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Color Selection System

The application features an advanced color selection system powered by color theory:

### Free Selection Mode
- Drag two selectors on the color wheel to choose your primary and secondary colors
- Real-time gradient preview updates as you drag
- Visual feedback with color hex values

### Recommendation Mode
Select a primary color and the system will recommend the best color harmony scheme based on:
- **Contrast Analysis**: Optimal contrast ratios for accessibility
- **Color Theory**: Mathematical harmony calculations
- **Gradient Quality**: Scoring based on visual appeal for gradients

The recommendation algorithm evaluates all harmony types and selects the best one for creating beautiful gradients.

## Getting Started

Read the documentation at https://opennext.js.org/cloudflare.

## Develop

Run the Next.js development server:

```bash
npm run dev
# or similar package manager command
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

## Preview

Preview the application locally on the Cloudflare runtime:

```bash
npm run preview
# or similar package manager command
```

## Deploy

Deploy the application to Cloudflare:

```bash
npm run deploy
# or similar package manager command
```

## Testing

Run the color utility tests to verify the color harmony algorithms:

```bash
node test-color-utils.js
```

This will test:
- HEX/RGB/HSL color conversions
- Color harmony calculations (complementary, analogous, triadic, etc.)
- Contrast ratio calculations
- Recommendation algorithm

## Custom Domain

The deployed application is available at:

**gbg.nuclearrockstone.xyz**

Configure your DNS and Cloudflare settings accordingly (add the appropriate CNAME/A records and route the domain to your Cloudflare deployment).

## API Usage

Generate gradients programmatically using the REST API:

```
GET https://gbg.nuclearrockstone.xyz/api?colors=hex_FF0000&colors=hex_00FF00&width=800&height=600
```

### Parameters:
- `colors`: Hex colors with `hex_` prefix (e.g., `hex_FF0000` for red)
- `width`: Image width in pixels (100-2000)
- `height`: Image height in pixels (100-2000)

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   └── route.ts          # API endpoint for gradient generation
│   ├── globals.css           # Global styles
│   ├── layout.tsx            # Root layout
│   └── page.tsx              # Main page with color wheel
├── components/
│   ├── ui/                   # UI components (Button, Card, Input)
│   └── ColorWheel.tsx        # Interactive color wheel component
├── hooks/
│   └── useGradientGenerator.tsx  # Gradient generation hook
└── lib/
    ├── colorUtils.ts         # Color theory algorithms and utilities
    ├── colorUtils.test.ts    # Test suite for color utilities
    ├── constants.ts          # Color presets and constants
    └── utils.ts              # General utility functions
```

## Color Theory Implementation

The color recommendation system is based on established color theory principles:

1. **Color Space Conversions**: Accurate HEX ↔ RGB ↔ HSL conversions
2. **Harmony Calculations**: Mathematical computation of color relationships on the HSL color wheel
3. **Contrast Scoring**: WCAG-inspired contrast ratio calculations
4. **Gradient Optimization**: Scoring algorithm optimized for gradient aesthetics

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## License

MIT License - feel free to use this project for personal or commercial purposes.
