# ID Card Printing Application

A comprehensive web application for editing and processing ID cards (Aadhaar, PAN, Driving License, etc.) with advanced image manipulation capabilities.

## Features

### 🖼️ Image Editing

- **Drag & Drop Upload**: Easy image upload with drag and drop functionality
- **Interactive Cropping**: Precise cropping with visual selection area
- **Zoom Control**: Adjustable zoom levels for detailed editing
- **Position Adjustment**: Fine-tune image positioning with sliders

### 🎨 Image Filters & Corrections

- **Brightness Control**: Adjust image brightness (-100 to +100)
- **Contrast Enhancement**: Modify image contrast for better clarity
- **Highlights Adjustment**: Fine-tune bright areas of the image
- **Shadow Control**: Adjust dark areas for better detail visibility

### 📐 Card Configuration

- **Multiple Card Types**: Support for various government IDs
  - Aadhaar Card
  - PAN Card
  - Driving License
  - Custom Government IDs
- **Aspect Ratio Control**: Customizable aspect ratios (e.g., 1:1, 4:3, 3:2)
- **Dimension Settings**: Set specific width and height values
- **Edit Area Selection**: Choose between Photo, Front, or Back editing

### 📄 PDF Output

- **Layout Options**:
  - Left & Right layout
  - Top & Bottom layout
- **Download Functionality**: Generate and download processed images as PDFs

### 🔧 Technical Features

- **API Integration**: Server-side image processing for better performance
- **Real-time Preview**: Live preview of all adjustments
- **Responsive Design**: Works on desktop and tablet devices
- **Modern UI**: Clean, professional interface with dark sidebar

## Technology Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **Styling**: Tailwind CSS 4
- **Image Processing**:
  - Client-side: Canvas API, react-image-crop
  - Server-side: Custom API routes
- **File Upload**: react-dropzone
- **Build Tool**: Turbopack

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd hubstar
```

2. Install dependencies:

```bash
npm install
```

3. Run the development server:

```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Scripts

- `npm run dev` - Start development server with Turbopack
- `npm run build` - Build for production with Turbopack
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## API Endpoints

### POST `/api/image-processing`

Process images with cropping and filtering operations.

**Request Body:**

```json
{
  "imageData": "base64-encoded-image",
  "crop": {
    "x": 100,
    "y": 100,
    "width": 300,
    "height": 300
  },
  "filters": {
    "brightness": -30,
    "contrast": 25,
    "highlights": 30,
    "shadow": -40
  }
}
```

**Response:**

```json
{
  "success": true,
  "processedImageData": "base64-encoded-processed-image",
  "message": "Image processed successfully"
}
```

## Usage Guide

### 1. Upload Image

- Drag and drop an image file onto the upload area
- Supported formats: JPEG, PNG, GIF
- The image will appear in the Editor panel

### 2. Configure Card Settings

- Select the appropriate card type from the dropdown
- Choose the area to edit (Photo, Front, or Back)
- Set dimensions and aspect ratio as needed

### 3. Edit Image

- Use the zoom slider to adjust magnification
- Click and drag to create a crop selection
- Adjust position sliders to fine-tune placement

### 4. Apply Filters

- Use the Image Correction sliders to adjust:
  - Brightness
  - Contrast
  - Highlights
  - Shadows
- Click "Apply Crop" to process the image

### 5. Generate Output

- Choose PDF layout (Left & Right or Top & Bottom)
- Click "Download PDF" to generate and download the result

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   └── image-processing/
│   │       └── route.ts          # Image processing API
│   ├── globals.css               # Global styles
│   ├── layout.tsx                # Root layout
│   └── page.tsx                  # Main page
├── components/
│   └── CardPrinting.tsx          # Main component
└── ...
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions, please open an issue in the repository or contact the development team.
