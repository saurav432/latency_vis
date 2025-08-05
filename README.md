# Cryptocurrency Exchange Topology

An interactive 3D visualization of major cryptocurrency exchange server locations and their cloud infrastructure, built with Next.js, Three.js, and TypeScript.

## Features

### 🌍 Interactive 3D Globe
- Realistic Earth globe with satellite texture
- Constrained rotation (axis and equator only)
- Smooth camera controls with zoom and pan
- Atmospheric glow effect

### 🏢 Exchange Server Visualization
- **Geographic Accuracy**: Servers positioned at their actual global locations
- **Cloud Provider Coding**: Color-coded markers by cloud provider (AWS, GCP, Azure)
- **Shape Differentiation**: Different geometric shapes for each cloud provider
- **Size Variation**: Marker sizes reflect exchange importance/volume
- **Status Indicators**: Visual status (online, maintenance, offline)

### ⚡ Real-time Latency Connections
- **Dynamic Connections**: Animated latency lines between major exchanges
- **Color-coded Latency**: Green (low), Yellow (medium), Red (high)
- **Pulsing Animation**: Moving pulse indicators along connection paths
- **Curved Paths**: Realistic curved connections over the globe surface

### 📊 Interactive Controls
- **Search Functionality**: Filter exchanges by name, location, or provider
- **Cloud Provider Filter**: Show/hide exchanges by cloud provider
- **Latency Threshold**: Single slider to filter by latency threshold
- **Status Filter**: Filter by server status (online, maintenance, offline)
- **Layer Toggle**: Enable/disable real-time connections

### 📈 Historical Data
- **Server Details Modal**: Click markers for detailed server information
- **Historical Latency Charts**: Time-series data with multiple time ranges
- **Statistics Dashboard**: Min, average, and max latency metrics
- **Interactive Charts**: Visual latency trends over time

## Technology Stack

- **Frontend**: Next.js 14 with App Router
- **3D Graphics**: Three.js with React Three Fiber
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: React Hooks
- **Build Tool**: Vite (via Next.js)

## Installation

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Setup
```bash
# Clone the repository
git clone <repository-url>
cd latency-map

# Install dependencies
npm install

# Run development server
npm run dev
```

The application will be available at `http://localhost:3000`

## Usage

### Navigation
- **Rotate Globe**: Click and drag to rotate around the axis and equator
- **Zoom**: Mouse wheel or pinch gestures
- **Pan**: Right-click and drag (if enabled)

### Interaction
- **View Server Details**: Click on any exchange marker
- **Historical Data**: Use the time range dropdown in server modals
- **Filter Servers**: Use the control panel on the top-left
- **Toggle Layers**: Use the visualization controls

### Controls Panel
- **Search**: Type to filter exchanges by name, location, or provider
- **Cloud Providers**: Check/uncheck to show specific providers
- **Latency Threshold**: Adjust the slider to filter by latency
- **Status**: Filter by online, maintenance, or offline status
- **Real-time Connections**: Toggle connection visibility

## Data Sources

### Exchange Information
- **Server Locations**: Real geographic coordinates
- **Cloud Providers**: Actual cloud infrastructure used
- **Regions**: AWS/GCP/Azure region codes
- **Latency**: Simulated latency data based on geographic distance

### Mock Data Generation
- **Historical Latency**: Time-series data with realistic variations
- **Connection Patterns**: Based on major exchange relationships
- **Status Updates**: Simulated server status changes

## Project Structure

```
src/
├── app/                    # Next.js app router
│   └── page.tsx           # Main application page
├── components/             # React components
│   ├── CameraControls.tsx # 3D camera controls
│   ├── ControlPanel.tsx   # Interactive controls
│   ├── EnhancedGlobe.tsx  # 3D globe component
│   ├── ExchangeMarker.tsx # Exchange server markers
│   ├── HistoricalLatencyChart.tsx # Historical data charts
│   ├── LatencyConnection.tsx # Connection animations
│   ├── LatencyManager.tsx # Connection management
│   ├── Legend.tsx         # Visual legend
│   └── ServerModal.tsx    # Server detail modals
├── data/                  # Data sources
│   └── exchangeServers.ts # Exchange server data
└── utils/                 # Utility functions
    └── coordinates.ts     # Geographic coordinate utilities
```

## Key Components

### EnhancedGlobe
- Renders the 3D Earth globe with satellite texture
- Manages exchange markers and latency connections
- Handles server grouping by location

### ExchangeMarker
- Displays individual exchange servers as 3D markers
- Color-coded by cloud provider
- Shape-coded by provider type
- Size reflects exchange importance

### LatencyConnection
- Creates animated connections between servers
- Curved paths over the globe surface
- Color-coded by latency levels
- Pulsing animation effects

### ControlPanel
- Provides interactive filtering controls
- Real-time search functionality
- Layer visibility toggles
- Responsive design for mobile/desktop

## Customization

### Adding New Exchanges
Edit `src/data/exchangeServers.ts`:
```typescript
{
  id: 'new-exchange',
  name: 'New Exchange',
  location: 'City, Country',
  coordinates: { lat: 0.0, lng: 0.0 },
  type: 'exchange',
  cloudProvider: 'AWS',
  region: 'us-east-1',
  latency: 15,
  status: 'online',
  description: 'Exchange description'
}
```

### Modifying Visual Styles
- **Marker Colors**: Update color logic in `ExchangeMarker.tsx`
- **Connection Styles**: Modify `LatencyConnection.tsx`
- **Globe Appearance**: Adjust in `EnhancedGlobe.tsx`

### Adjusting Controls
- **Filter Options**: Modify `ControlPanel.tsx`
- **Camera Behavior**: Update `CameraControls.tsx`
- **Modal Content**: Customize `ServerModal.tsx`

## Performance Optimizations

- **Memoization**: Heavy calculations memoized with useMemo
- **Lazy Loading**: Components loaded on demand
- **Efficient Rendering**: Only visible connections rendered
- **Optimized 3D**: Reduced polygon counts where appropriate

## Browser Support

- **Modern Browsers**: Chrome, Firefox, Safari, Edge
- **WebGL Support**: Required for 3D graphics
- **Mobile**: Responsive design with touch controls

## Development

### Available Scripts
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run type-check   # Run TypeScript checks
```

### Code Quality
- **TypeScript**: Full type safety
- **ESLint**: Code linting and formatting
- **Prettier**: Consistent code formatting

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Acknowledgments

- **Three.js**: 3D graphics library
- **React Three Fiber**: React integration for Three.js
- **Next.js**: React framework
- **Tailwind CSS**: Utility-first CSS framework
