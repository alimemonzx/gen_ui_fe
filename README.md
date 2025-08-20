# GenChart AI - Chart Generation App

A React application that allows users to generate charts using AI prompts. The app features a split-screen layout with prompt input on the left and chart visualization on the right.

## Features

- **AI-Powered Chart Generation**: Generate charts by describing what you want in natural language
- **Multiple Chart Types**: Support for bar charts, line charts, pie charts, and scatter plots
- **Interactive Visualizations**: Powered by Plotly.js for rich, interactive chart displays
- **Recent Charts**: View and select from previously generated charts
- **Responsive Design**: Modern UI with Tailwind CSS

## Component Structure

The application is broken down into the following components:

### Core Components

- `App.tsx` - Main application component with state management
- `Header.tsx` - Application header with branding
- `ChartPrompt.tsx` - Input section for chart generation prompts
- `ChartList.tsx` - List of recent charts with selection functionality
- `ChartVisualization.tsx` - Chart display using Plotly.js

### Types

- `types/index.ts` - TypeScript interfaces for chart data and component props

## Technologies Used

- **React 18** - Frontend framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Plotly.js** - Chart visualization library
- **Vite** - Build tool

## Getting Started

1. Install dependencies:

   ```bash
   yarn install
   ```

2. Start the development server:

   ```bash
   yarn dev
   ```

3. Open your browser and navigate to `http://localhost:5173`

## Usage

1. Enter a description of the chart you want to generate in the prompt field
2. Click "Generate Chart" to create a new chart
3. View the generated chart in the visualization panel
4. Select from recent charts in the left sidebar

## Build

To build for production:

```bash
yarn build
```

## Project Structure

```
src/
├── components/
│   ├── Header.tsx
│   ├── ChartPrompt.tsx
│   ├── ChartList.tsx
│   └── ChartVisualization.tsx
├── types/
│   └── index.ts
├── App.tsx
├── main.tsx
└── index.css
```

## Chart Types Supported

- **Bar Charts**: Display categorical data with rectangular bars
- **Line Charts**: Show trends over time with connected data points
- **Pie Charts**: Represent proportions of a whole with circular segments
- **Scatter Plots**: Display correlation between two variables with points
