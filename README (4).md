# Madness Predictor 🏀

A modern web application that generates March Madness bracket projections by blending real-time **AP Poll momentum** with **KenPom efficiency metrics** using Gemini 3.1 Pro.

![Madness Predictor](https://picsum.photos/seed/basketball/1200/600)

## 🌟 Features

- **Hybrid Simulation Engine**: Leverages Gemini 3.1 Pro to simulate tournament outcomes.
- **Strategic Calibration**: 4-question setup to influence the prediction logic.
- **Interactive Brackets**: Collapsible regions and high-fidelity championship visualizations.
- **Modern UI**: Built with React 19, Tailwind CSS 4.0, and Motion.

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- A Gemini API Key (get one at [Google AI Studio](https://aistudio.google.com/))

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/your-username/madness-predictor.git
   cd madness-predictor
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   Create a `.env` file in the root directory:
   ```env
   GEMINI_API_KEY=your_api_key_here
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

## 🛠️ Tech Stack

- **Framework**: [React 19](https://react.dev/)
- **AI**: [@google/genai](https://www.npmjs.com/package/@google/genai) (Gemini 3.1 Pro)
- **Styling**: [Tailwind CSS 4.0](https://tailwindcss.com/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Animations**: [Motion](https://motion.dev/)

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
