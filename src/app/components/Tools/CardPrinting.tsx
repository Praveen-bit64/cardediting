'use client';

import { useState, useEffect } from 'react';
import {
    HiEye,
    HiDocumentText,
    HiPhoto
} from 'react-icons/hi2';
import { HiX, HiDownload, HiAdjustments } from 'react-icons/hi';
import { CiCrop } from 'react-icons/ci';
import { FaCropAlt } from 'react-icons/fa';
import { HiOutlineCloudArrowUp } from 'react-icons/hi2';
import Image from 'next/image';
import { HiArrowLeft, HiMiniCircleStack, HiArrowRight } from 'react-icons/hi2';
import ImageCropModal from './ImageCropModal';
import SimpleCropper from './SimpleCropper';
import SampleBaseCropper from './SampleBaseCropper';

const CardPrinting = () => {
    const [zoom, setZoom] = useState(50);
    const [fromLeft, setFromLeft] = useState(30);
    const [fromTop, setFromTop] = useState(30);
    const [brightness, setBrightness] = useState(-30);
    const [contrast, setContrast] = useState(25);
    const [highlights, setHighlights] = useState(30);
    const [shadow, setShadow] = useState(-40);
    const [activeAreas, setActiveAreas] = useState<string[]>(['front', 'back']);
    const [layout, setLayout] = useState('left-right');
    const [imageUploaded, setImageUploaded] = useState(false);
    const [uploadedImage, setUploadedImage] = useState<string | null>(null);
    const [position, setPosition] = useState('center');
    const [pixelX, setPixelX] = useState(260);
    const [pixelY, setPixelY] = useState(160);
    const [isCropperOpen, setIsCropperOpen] = useState(false);
    const [croppedImage, setCroppedImage] = useState<string | null>(null);
    const [availableAreas, setAvailableAreas] = useState<string[]>([]);
    const [croppedForAreas, setCroppedForAreas] = useState<string[]>([]);
    const [croppedImages, setCroppedImages] = useState<{ [key: string]: string }>({});
    const [imageDimensions, setImageDimensions] = useState<{ [key: string]: { width: number, height: number } }>({});
    const [imagePositions, setImagePositions] = useState<{ [key: string]: { x: number, y: number } }>({});
    const [imageSizes, setImageSizes] = useState<{ [key: string]: { width: number, height: number } }>({});
    const [draggedImage, setDraggedImage] = useState<string | null>(null);
    const [resizingImage, setResizingImage] = useState<string | null>(null);
    const [imageCounter, setImageCounter] = useState(0);
    const [imageAdjustments, setImageAdjustments] = useState<{ [key: string]: { brightness: number, contrast: number, highlights: number, shadow: number } }>({});
    const [originalImages, setOriginalImages] = useState<{ [key: string]: string }>({});
    const [selectedImageForAdjustment, setSelectedImageForAdjustment] = useState<string>('');
    const [previewHeight, setPreviewHeight] = useState(400);

    const positionOptions = [
        { key: 'start', label: 'Start', icon: <HiArrowLeft className="w-4 h-4" /> },
        { key: 'center', label: 'Center', icon: <HiMiniCircleStack className="w-4 h-4" /> },
        { key: 'end', label: 'End', icon: <HiArrowRight className="w-4 h-4" /> }
    ];

    // Update preview height when images or layout changes
    useEffect(() => {
        if (layout === 'left-right') {
            setPreviewHeight(600); // Increased from 400
        } else {
            const imageCount = Object.keys(croppedImages).length;
            setPreviewHeight(Math.max(600, imageCount * 240 + 100)); // Increased from 400 and 40
        }
    }, [croppedImages, layout]);

    const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                setUploadedImage(e.target?.result as string);
                setImageUploaded(true);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleRemoveImage = () => {
        setImageUploaded(false);
        setUploadedImage(null);
    };

    const handleAreaToggle = (area: string) => {
        // Only allow toggling if the area is available
        if (!availableAreas.includes(area)) {
            return; // Don't allow selection of unavailable areas
        }

        // If both front and back are cropped, don't allow unchecking either
        if (croppedForAreas.includes('front') && croppedForAreas.includes('back')) {
            return; // Don't allow unchecking when both are cropped
        }

        if (area === 'photo') {
            // If photo is being selected, unselect all others
            setActiveAreas(['photo']);
        } else {
            // For front/back areas, allow toggling between them
            setActiveAreas(prev => {
                if (prev.includes(area)) {
                    // Remove the area (allow unchecking)
                    return prev.filter(a => a !== area);
                } else {
                    // Add the area, but only if it's available
                    if (availableAreas.includes(area)) {
                        return [...prev.filter(a => a !== 'photo'), area];
                    }
                    return prev;
                }
            });
        }
    };

    // Function to apply position adjustments to all images
    const applyPositionAdjustments = () => {
        const imageKeys = Object.keys(croppedImages);
        if (imageKeys.length === 0) return;

        const newPositions = { ...imagePositions };

        // Get actual preview container dimensions
        const previewContainer = document.querySelector('.preview-container');
        if (!previewContainer) return;

        const containerRect = previewContainer.getBoundingClientRect();
        const containerWidth = containerRect.width - 32; // Subtract padding (16px on each side)
        const containerHeight = containerRect.height - 32; // Subtract padding (16px on each side)

        imageKeys.forEach((imageKey, index) => {
            const imageWidth = imageSizes[imageKey]?.width || 200;
            const imageHeight = imageSizes[imageKey]?.height || 200;

            // Start with layout-based positioning
            let baseX = 20;
            let baseY = 20;

            if (layout === 'left-right') {
                // Place images side by side horizontally
                baseX = 20 + (index * 220); // 220px spacing
                baseY = 20;
            } else if (layout === 'top-bottom') {
                // Place images vertically
                baseX = 20;
                baseY = 20 + (index * 220); // 220px spacing
            }

            // Then apply position adjustments on top of layout positioning
            let newX = baseX;
            let newY = baseY;

            // Apply position based on selected position
            if (position === 'start') {
                newX = 16; // Left edge with padding
            } else if (position === 'center') {
                newX = (containerWidth - imageWidth) / 2 + 16; // Center horizontally
            } else if (position === 'end') {
                newX = containerWidth - imageWidth + 16; // Right edge with padding
            }

            // Apply fromLeft and fromTop adjustments as percentage of available space
            const availableWidth = containerWidth - imageWidth;
            const availableHeight = containerHeight - imageHeight;

            newX += (fromLeft / 100) * availableWidth;
            newY += (fromTop / 100) * availableHeight;

            // Ensure positions stay within bounds
            newX = Math.max(16, Math.min(newX, containerWidth - imageWidth + 16));
            newY = Math.max(16, Math.min(newY, containerHeight - imageHeight + 16));

            newPositions[imageKey] = { x: newX, y: newY };
        });

        setImagePositions(newPositions);
    };

    // Apply position adjustments when position, fromLeft, or fromTop changes
    useEffect(() => {
        if (Object.keys(croppedImages).length > 0) {
            // Small delay to ensure DOM is ready
            setTimeout(() => {
                applyPositionAdjustments();
            }, 100);
        }
    }, [position, fromLeft, fromTop, imageSizes, previewHeight]);

    const getImageDimensions = (imageUrl: string): Promise<{ width: number, height: number }> => {
        return new Promise((resolve) => {
            const img = new window.Image();
            img.onload = () => {
                resolve({ width: img.naturalWidth, height: img.naturalHeight });
            };
            img.src = imageUrl;
        });
    };

    const handleCropComplete = async (croppedImageUrl: string, selectedOption: string) => {
        setCroppedImage(croppedImageUrl);
        setIsCropperOpen(false);

        // Parse the selected options from cropper
        const selectedAreas = selectedOption.split(',').map(area => area.trim());

        // Get actual image dimensions
        const dimensions = await getImageDimensions(croppedImageUrl);

        // Create unique key for this image
        const imageKey = `image_${imageCounter}`;
        setImageCounter(prev => prev + 1);

        // Store cropped images and dimensions
        const newCroppedImages = { ...croppedImages };
        const newImageDimensions = { ...imageDimensions };
        const newImagePositions = { ...imagePositions };
        const newImageSizes = { ...imageSizes };

        // Add the new image with unique key
        newCroppedImages[imageKey] = croppedImageUrl;
        newImageDimensions[imageKey] = dimensions;

        // Store original image for adjustments
        setOriginalImages(prev => ({
            ...prev,
            [imageKey]: croppedImageUrl
        }));

        // Get existing images count BEFORE adding the new image
        const existingImageCount = Object.keys(croppedImages).length;

        // Set default position based on PDF layout
        let baseX = 20;
        let baseY = 20;

        if (existingImageCount === 0) {
            // First image always goes to top-left
            baseX = 20;
            baseY = 20;
        } else {
            // Subsequent images follow layout rules
            if (layout === 'left-right') {
                // Place images side by side horizontally
                baseX = 20 + (existingImageCount * 220); // 220px spacing
                baseY = 20;
            } else if (layout === 'top-bottom') {
                // Place images vertically
                baseX = 20;
                baseY = 20 + (existingImageCount * 220); // 220px spacing
            }
        }

        // Instead of fixed square size, calculate size based on aspect ratio
        const aspectRatio = dimensions.width / dimensions.height;
        let displayWidth = 200;
        let displayHeight = 200;

        // Maintain aspect ratio while keeping reasonable size
        if (aspectRatio > 1) {
            // Landscape image - width is larger
            displayHeight = 200 / aspectRatio;
        } else {
            // Portrait or square image - height is larger or equal
            displayWidth = 200 * aspectRatio;
        }

        newImagePositions[imageKey] = { x: baseX, y: baseY };
        newImageSizes[imageKey] = { width: displayWidth, height: displayHeight };

        setCroppedImages(newCroppedImages);
        setImageDimensions(newImageDimensions);
        setImagePositions(newImagePositions);
        setImageSizes(newImageSizes);

        // Determine available areas based on what was cropped
        let availableAreas: string[] = [];
        if (selectedAreas.includes('photo')) {
            availableAreas = ['photo'];
        } else if (selectedAreas.includes('front') || selectedAreas.includes('back')) {
            // If front or back is cropped, make both front and back available
            availableAreas = ['front', 'back'];
        }

        setAvailableAreas(availableAreas);
        setCroppedForAreas(selectedAreas);

        // Update activeAreas based on what was cropped
        setActiveAreas(selectedAreas);

        console.log('Cropped image for:', selectedOption, croppedImageUrl, 'Dimensions:', dimensions);
    }

    const repositionImagesForLayout = (newLayout?: string) => {
        const imageKeys = Object.keys(croppedImages);
        const newPositions = { ...imagePositions };
        const currentLayout = newLayout || layout;

        console.log('Repositioning images for layout:', currentLayout, 'Images:', imageKeys);

        imageKeys.forEach((imageKey, index) => {
            let baseX = 20;
            let baseY = 20;

            if (currentLayout === 'left-right') {
                // Place images side by side horizontally
                baseX = 20 + (index * 220); // 220px spacing
                baseY = 20;
            } else if (currentLayout === 'top-bottom') {
                // Place images vertically
                baseX = 20;
                baseY = 20 + (index * 220); // 220px spacing
            }

            newPositions[imageKey] = { x: baseX, y: baseY };
            console.log(`Image ${imageKey} positioned at:`, baseX, baseY);
        });

        setImagePositions(newPositions);
    };

    const applyImageAdjustments = async (imageUrl: string, adjustments: { brightness: number, contrast: number, highlights: number, shadow: number }): Promise<string> => {
        return new Promise((resolve) => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            if (!ctx) {
                resolve(imageUrl);
                return;
            }

            const img = new window.Image();
            img.crossOrigin = 'anonymous';
            img.onload = () => {
                canvas.width = img.width;
                canvas.height = img.height;

                // Draw original image
                ctx.drawImage(img, 0, 0);

                // Get image data
                const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                const data = imageData.data;

                // Apply adjustments
                for (let i = 0; i < data.length; i += 4) {
                    let r = data[i];
                    let g = data[i + 1];
                    let b = data[i + 2];

                    // Apply brightness (increased sensitivity: divide by 2)
                    const brightnessAdjustment = adjustments.brightness / 2;
                    r = Math.max(0, Math.min(255, r + brightnessAdjustment));
                    g = Math.max(0, Math.min(255, g + brightnessAdjustment));
                    b = Math.max(0, Math.min(255, b + brightnessAdjustment));

                    // Apply contrast (increased sensitivity: divide by 1.5)
                    const contrastAdjustment = adjustments.contrast / 1.5;
                    const contrastFactor = (259 * (contrastAdjustment + 255)) / (255 * (259 - contrastAdjustment));
                    r = Math.max(0, Math.min(255, contrastFactor * (r - 128) + 128));
                    g = Math.max(0, Math.min(255, contrastFactor * (g - 128) + 128));
                    b = Math.max(0, Math.min(255, contrastFactor * (b - 128) + 128));

                    // Apply highlights (increased sensitivity: divide by 2.5)
                    const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
                    if (luminance > 128) {
                        const highlightAdjustment = adjustments.highlights / 2.5;
                        const highlightFactor = 1 + (highlightAdjustment / 100);
                        r = Math.max(0, Math.min(255, r * highlightFactor));
                        g = Math.max(0, Math.min(255, g * highlightFactor));
                        b = Math.max(0, Math.min(255, b * highlightFactor));
                    }

                    // Apply shadow (increased sensitivity: divide by 2.5)
                    if (luminance < 128) {
                        const shadowAdjustment = adjustments.shadow / 2.5;
                        const shadowFactor = 1 + (shadowAdjustment / 100);
                        r = Math.max(0, Math.min(255, r * shadowFactor));
                        g = Math.max(0, Math.min(255, g * shadowFactor));
                        b = Math.max(0, Math.min(255, b * shadowFactor));
                    }

                    data[i] = r;
                    data[i + 1] = g;
                    data[i + 2] = b;
                }

                // Put modified image data back
                ctx.putImageData(imageData, 0, 0);

                // Convert to data URL
                resolve(canvas.toDataURL('image/png'));
            };
            img.onerror = () => resolve(imageUrl);
            img.src = imageUrl;
        });
    };

    const handleAdjustmentChange = async (imageKey: string, adjustmentType: string, value: number) => {
        const currentAdjustments = imageAdjustments[imageKey] || { brightness: 0, contrast: 0, highlights: 0, shadow: 0 };
        const newAdjustments = { ...currentAdjustments, [adjustmentType]: value };

        setImageAdjustments(prev => ({
            ...prev,
            [imageKey]: newAdjustments
        }));

        // Apply adjustments to the ORIGINAL image (not the already adjusted one)
        const originalImageUrl = originalImages[imageKey];
        if (originalImageUrl) {
            const adjustedImageUrl = await applyImageAdjustments(originalImageUrl, newAdjustments);
            setCroppedImages(prev => ({
                ...prev,
                [imageKey]: adjustedImageUrl
            }));
        }
    };

    const downloadPreview = async () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Set fixed canvas size to match preview area - INCREASED HEIGHT
        const minWidth = 800;
        const minHeight = 800; // Increased from 600
        canvas.width = minWidth;
        canvas.height = minHeight;

        // Fill background
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Add border
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 2;
        ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

        // Add title
        ctx.fillStyle = '#1e293b';
        ctx.font = 'bold 24px Arial';
        ctx.textAlign = 'center';
        // ctx.fillText('ID Card Preview', canvas.width / 2, 50);

        // Draw images at exact same positions as preview
        const imagePromises = Object.entries(croppedImages).map(async ([area, imageUrl]) => {
            return new Promise<void>((resolve) => {
                const img = new window.Image();
                img.crossOrigin = 'anonymous';
                img.onload = () => {
                    // Get exact position from imagePositions (same as preview)
                    const position = imagePositions[area] || { x: 20, y: 20 };

                    // Use exact sizes from imageSizes (same as preview)
                    const customSize = imageSizes[area];
                    const width = customSize?.width || 200;
                    const height = customSize?.height || 200;

                    // Draw image at exact same position as preview
                    ctx.drawImage(img, position.x, position.y, width, height);

                    resolve();
                };
                img.onerror = () => resolve(); // Skip if image fails to load
                img.src = imageUrl;
            });
        });

        // Wait for all images to load and draw
        await Promise.all(imagePromises);

        // Create download link
        const link = document.createElement('a');
        link.download = 'id-card-preview.png';
        link.href = canvas.toDataURL();
        link.click();
    };

    const removeCroppedImage = (area: string) => {
        const newCroppedImages = { ...croppedImages };
        const newImageDimensions = { ...imageDimensions };
        const newImagePositions = { ...imagePositions };
        const newImageSizes = { ...imageSizes };
        const newImageAdjustments = { ...imageAdjustments };
        const newOriginalImages = { ...originalImages };

        delete newCroppedImages[area];
        delete newImageDimensions[area];
        delete newImagePositions[area];
        delete newImageSizes[area];
        delete newImageAdjustments[area];
        delete newOriginalImages[area];

        setCroppedImages(newCroppedImages);
        setImageDimensions(newImageDimensions);
        setImagePositions(newImagePositions);
        setImageSizes(newImageSizes);
        setImageAdjustments(newImageAdjustments);
        setOriginalImages(newOriginalImages);

        // Update active areas
        setActiveAreas(prev => prev.filter(a => a !== area));

        // Update cropped for areas
        setCroppedForAreas(prev => prev.filter(a => a !== area));
    };

    const handleMouseDown = (e: React.MouseEvent, imageKey: string) => {
        e.preventDefault();
        e.stopPropagation();
        setDraggedImage(imageKey);

        const rect = e.currentTarget.getBoundingClientRect();
        const startX = e.clientX - rect.left;
        const startY = e.clientY - rect.top;

        const handleMouseMove = (e: MouseEvent) => {
            const container = document.querySelector('.preview-container');
            if (!container) return;

            const containerRect = container.getBoundingClientRect();
            const newX = Math.max(0, Math.min(e.clientX - containerRect.left - startX, containerRect.width - rect.width));
            const newY = Math.max(0, Math.min(e.clientY - containerRect.top - startY, containerRect.height - rect.height));

            setImagePositions(prev => ({
                ...prev,
                [imageKey]: { x: newX, y: newY }
            }));
        };

        const handleMouseUp = () => {
            setDraggedImage(null);
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
        };

        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);
    };

    const handleResizeStart = (e: React.MouseEvent, imageKey: string) => {
        e.preventDefault();
        e.stopPropagation();
        setResizingImage(imageKey);

        const rect = e.currentTarget.getBoundingClientRect();
        const startX = e.clientX;
        const startY = e.clientY;
        const startWidth = imageSizes[imageKey]?.width || 200;
        const startHeight = imageSizes[imageKey]?.height || 200;

        const handleMouseMove = (e: MouseEvent) => {
            const deltaX = e.clientX - startX;
            const deltaY = e.clientY - startY;

            const newWidth = Math.max(50, startWidth + deltaX);
            const newHeight = Math.max(50, startHeight + deltaY);

            setImageSizes(prev => ({
                ...prev,
                [imageKey]: { width: newWidth, height: newHeight }
            }));
        };

        const handleMouseUp = () => {
            setResizingImage(null);
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
        };

        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);
    };

    return (
        <div className="w-full min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/30 backdrop-blur-xl relative overflow-hidden">
            {/** Image Crop Modal */}
            {/* <ImageCropModal /> */}
            {/* Background Pattern */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_30%,rgba(59,130,246,0.08),transparent_50%)] pointer-events-none"></div>
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_70%,rgba(147,51,234,0.08),transparent_50%)] pointer-events-none"></div>

            {/* Header */}
            <div className="relative z-10 p-6 border-b border-white/20 bg-white/40 backdrop-blur-md">
                <h1 className="text-3xl font-bold text-center bg-gradient-to-r from-slate-800 via-blue-700 to-purple-700 bg-clip-text text-transparent">
                    ID Card Printing
                </h1>
                <p className="text-center text-slate-500 mt-2">Professional ID card editing and preparation tool</p>
            </div>

            {/* Cropper modal */}
            <div className="w-full flex justify-center p-4">
                <button
                    className="inline-flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl hover:shadow-blue-500/25 transform hover:scale-105 transition-all duration-300 border border-white/20 backdrop-blur-sm"
                    onClick={() => setIsCropperOpen(true)}
                >
                    <CiCrop className="w-5 h-5" />
                    Open Cropper
                </button>
            </div>

            {/* Main Content */}
            <div className="relative z-10 p-6">
                <div className="grid grid-cols-12 gap-6 h-full">
                    {/* Left Panel - Image Manipulation */}
                    <div className="col-span-8 space-y-6">
                        {/* Image Upload Section - Shows Initially */}
                        {false && (
                            <div className="bg-white/60 backdrop-blur-md rounded-2xl border border-white/30 shadow-xl shadow-blue-500/10 p-12">
                                <div className="text-center">
                                    <div className="mx-auto w-24 h-24 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center mb-6">
                                        <HiOutlineCloudArrowUp className="w-12 h-12 text-blue-600" />
                                    </div>
                                    <h2 className="text-2xl font-bold text-slate-800 mb-4">Upload Your ID Card Image</h2>
                                    <p className="text-slate-600 mb-8 max-w-md mx-auto">
                                        Drag and drop your ID card image here, or click to browse. We support JPG, PNG, and PDF formats.
                                    </p>

                                    <label className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-semibold cursor-pointer hover:shadow-lg hover:shadow-blue-500/25 transition-all duration-300">
                                        <input
                                            type="file"
                                            accept="image/*,.pdf"
                                            onChange={handleImageUpload}
                                            className="hidden"
                                        />
                                        Choose Image
                                    </label>

                                    <div className="mt-6 text-sm text-slate-500">
                                        <p>Supported formats: JPG, PNG, PDF</p>
                                        <p>Maximum file size: 10MB</p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* CROPPER Section - Shows After Upload */}
                        {imageUploaded && (
                            <div className="bg-white/60 backdrop-blur-md rounded-2xl border border-white/30 shadow-xl shadow-blue-500/10 p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                                        <FaCropAlt className="w-5 h-5 text-blue-600" />
                                        CROPPER
                                    </h2>
                                    <button
                                        onClick={handleRemoveImage}
                                        className="w-8 h-8 bg-gradient-to-br from-slate-500 to-slate-600 rounded-full flex items-center justify-center text-white hover:scale-110 transition-transform duration-300 shadow-md"
                                    >
                                        <HiX className="w-4 h-4" />
                                    </button>
                                </div>

                                {/* Zoom Slider */}
                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-slate-700 mb-2">Zoom</label>
                                    <input
                                        type="range"
                                        min="0"
                                        max="100"
                                        value={zoom}
                                        onChange={(e) => setZoom(Number(e.target.value))}
                                        className="w-full h-2 bg-gradient-to-r from-blue-200 to-purple-200 rounded-lg appearance-none cursor-pointer slider"
                                    />
                                </div>

                                {/* Image Display Area */}
                                <div className="relative bg-gradient-to-br from-slate-100 to-slate-200 rounded-xl p-8 border-2 border-dashed border-slate-300 min-h-[400px] flex items-center justify-center">
                                    {/* Uploaded Image */}
                                    {uploadedImage && (
                                        <div className="relative">
                                            <img
                                                src={uploadedImage}
                                                alt="Uploaded ID Card"
                                                className="max-w-full max-h-80 rounded-lg shadow-lg"
                                                style={{ transform: `scale(${1 + zoom / 100})` }}
                                            />

                                            {/* Cropping Box */}
                                            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-16 h-20 border-2 border-dashed border-blue-500 bg-blue-500/10 rounded-lg">
                                                <div className="absolute -top-1 -left-1 w-2 h-2 bg-blue-500 rounded-full"></div>
                                                <div className="absolute -top-1 -right-1 w-2 h-2 bg-blue-500 rounded-full"></div>
                                                <div className="absolute -bottom-1 -left-1 w-2 h-2 bg-blue-500 rounded-full"></div>
                                                <div className="absolute -bottom-1 -right-1 w-2 h-2 bg-blue-500 rounded-full"></div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* PREVIEW Section - Shows After Upload */}
                        {true && (
                            <div className="bg-white/60 backdrop-blur-md rounded-2xl border border-white/30 shadow-xl shadow-blue-500/10 p-6">
                                <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2 mb-4">
                                    <HiEye className="w-5 h-5 text-purple-600" />
                                    PREVIEW
                                </h2>

                                {/* Quick Adjustments - Hidden when there are exactly 2 images */}
                                {Object.keys(croppedImages).length !== 2 && (
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-3 col-span-12">
                                            <div className="flex items-center justify-between">
                                                <label className="block text-sm font-medium text-slate-700">Quick Adjustments</label>
                                                {Object.keys(croppedImages).length > 0 && (
                                                    <span className="text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded">
                                                        Controls {Object.keys(croppedImages).length} image{Object.keys(croppedImages).length > 1 ? 's' : ''}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="flex gap-2">
                                                {positionOptions.map((option) => (
                                                    <button
                                                        key={option.key}
                                                        onClick={() => setPosition(option.key)}
                                                        className={`flex-1 px-3 py-2 rounded-lg font-medium text-sm transition-all duration-300 flex items-center justify-center gap-2 ${position === option.key
                                                            ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg shadow-blue-500/25'
                                                            : 'bg-white/80 text-slate-600 hover:bg-white hover:shadow-md border border-slate-200'
                                                            }`}
                                                    >
                                                        {option.icon}
                                                        {option.label}
                                                    </button>
                                                ))}
                                            </div>
                                            {Object.keys(croppedImages).length > 0 && (
                                                <button
                                                    onClick={() => {
                                                        setPosition('center');
                                                        setFromLeft(30);
                                                        setFromTop(30);
                                                    }}
                                                    className="w-full px-3 py-2 text-xs bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg transition-all duration-200"
                                                >
                                                    Reset Positions
                                                </button>
                                            )}
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-2">From Left</label>
                                            <div className="flex items-center gap-3">
                                                <input
                                                    type="range"
                                                    min="0"
                                                    max="100"
                                                    value={fromLeft}
                                                    onChange={(e) => setFromLeft(Number(e.target.value))}
                                                    className="flex-1 h-2 bg-gradient-to-r from-purple-200 to-blue-200 rounded-lg appearance-none cursor-pointer slider"
                                                />
                                                <input
                                                    type="number"
                                                    value={fromLeft}
                                                    onChange={(e) => setFromLeft(Number(e.target.value))}
                                                    className="w-16 px-2 py-1 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-2">From Top</label>
                                            <div className="flex items-center gap-3">
                                                <input
                                                    type="range"
                                                    min="0"
                                                    max="100"
                                                    value={fromTop}
                                                    onChange={(e) => setFromTop(Number(e.target.value))}
                                                    className="flex-1 h-2 bg-gradient-to-r from-purple-200 to-blue-200 rounded-lg appearance-none cursor-pointer slider"
                                                />
                                                <input
                                                    type="number"
                                                    value={fromTop}
                                                    onChange={(e) => setFromTop(Number(e.target.value))}
                                                    className="w-16 px-2 py-1 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Pixel Points Section */}
                                {/* <div className="mt-4 grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">X Position (px)</label>
                                        <input
                                            type="number"
                                            value={pixelX}
                                            onChange={(e) => setPixelX(Number(e.target.value))}
                                            className="w-full px-3 py-2 text-sm bg-white/80 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">Y Position (px)</label>
                                        <input
                                            type="number"
                                            value={pixelY}
                                            onChange={(e) => setPixelY(Number(e.target.value))}
                                            className="w-full px-3 py-2 text-sm bg-white/80 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        />
                                    </div>
                                </div> */}

                                {/* Preview Image */}
                                <div className="mt-4 bg-gradient-to-br from-slate-100 to-slate-200 rounded-xl p-4 border border-slate-300 overflow-x-hidden">
                                    {/* Download Button - Outside Preview */}
                                    <div className="mb-4 flex justify-end">
                                        <button
                                            onClick={downloadPreview}
                                            disabled={Object.keys(croppedImages).length === 0}
                                            className={`px-6 py-3 rounded-lg shadow-lg transition-all duration-300 flex items-center gap-2 font-medium ${Object.keys(croppedImages).length === 0
                                                ? 'bg-gray-400 text-gray-600 cursor-not-allowed'
                                                : 'bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white hover:shadow-xl'
                                                }`}
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                            </svg>
                                            Download Preview
                                        </button>
                                    </div>

                                    <div
                                        className="preview-container bg-white rounded-lg shadow-inner p-4 w-full relative overflow-hidden"
                                        style={{
                                            minHeight: `${previewHeight}px`
                                        }}
                                    >
                                        {Object.keys(croppedImages).length === 0 ? (
                                            <div className="flex items-center justify-center h-32">
                                                <span className="text-slate-400 text-sm">Preview will appear here</span>
                                            </div>
                                        ) : (
                                            <>
                                                {/* Render all cropped images dynamically */}
                                                {Object.entries(croppedImages).map(([imageKey, imageUrl]) => (
                                                    <div
                                                        key={imageKey}
                                                        className="absolute cursor-move group select-none"
                                                        style={{
                                                            left: imagePositions[imageKey]?.x || 20,
                                                            top: imagePositions[imageKey]?.y || 20,
                                                            zIndex: draggedImage === imageKey ? 10 : 1
                                                        }}
                                                        onMouseDown={(e) => handleMouseDown(e, imageKey)}
                                                    >
                                                        <div className="relative">
                                                            <img
                                                                src={imageUrl}
                                                                alt={`Cropped Image ${imageKey}`}
                                                                className="border-2 border-blue-700 rounded-lg shadow-lg"
                                                                style={{
                                                                    width: imageSizes[imageKey]?.width || 200,
                                                                    height: imageSizes[imageKey]?.height || 200,
                                                                    objectFit: 'cover' // Changed from 'contain' to 'cover'
                                                                }}
                                                                draggable={false}
                                                            />
                                                            <button
                                                                onClick={() => removeCroppedImage(imageKey)}
                                                                className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 shadow-lg"
                                                            >
                                                                <HiX className="w-3 h-3" />
                                                            </button>
                                                            {/* Resize Handle */}
                                                            <div
                                                                className="absolute bottom-0 right-0 w-4 h-4 bg-blue-600 cursor-se-resize opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                                                                onMouseDown={(e) => handleResizeStart(e, imageKey)}
                                                                style={{
                                                                    clipPath: 'polygon(100% 0%, 0% 100%, 100% 100%)'
                                                                }}
                                                            />
                                                        </div>
                                                    </div>
                                                ))}
                                            </>
                                        )}

                                        {/* Download Button */}
                                        {/* {Object.keys(croppedImages).length > 0 && (
                                            <button
                                                onClick={downloadPreview}
                                                className="mt-4 px-6 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg font-medium hover:shadow-lg hover:shadow-green-500/25 transition-all duration-300 flex items-center gap-2"
                                            >
                                                <HiDownload className="w-4 h-4" />
                                                Download Preview
                                            </button>
                                        )} */}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Right Panel - Controls */}
                    <div className="col-span-4 space-y-6">
                        {/* Select Card Type */}
                        {/* <div className="bg-white/60 backdrop-blur-md rounded-2xl border border-white/30 shadow-xl shadow-blue-500/10 p-6">
                            <label className="block text-sm font-medium text-slate-700 mb-3">Select Card Type</label>
                            <select className="w-full px-4 py-3 bg-white/80 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300">
                                <option>Govt ID 1</option>
                                <option>Govt ID 2</option>
                                <option>Custom ID</option>
                            </select>
                        </div> */}

                        {/* Area to Edit */}
                        <div className="bg-white/60 backdrop-blur-md rounded-2xl border border-white/30 shadow-xl shadow-blue-500/10 p-6">
                            <h3 className="text-lg font-semibold text-slate-800 mb-4">Image Working</h3>

                            {/* Buttons */}
                            <div className="grid grid-cols-3 gap-2 mb-4">
                                {['Photo', 'Front', 'Back'].map((area) => {
                                    const areaKey = area.toLowerCase();
                                    const isAvailable = availableAreas.length === 0 || availableAreas.includes(areaKey);
                                    const isCropped = croppedForAreas.includes(areaKey);
                                    const isActive = activeAreas.includes(areaKey);

                                    return (
                                        <button
                                            key={area}
                                            onClick={() => handleAreaToggle(areaKey)}
                                            disabled={!isAvailable}
                                            className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 ${!isAvailable
                                                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                                : isActive
                                                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg shadow-blue-500/25'
                                                    : 'bg-white/80 text-slate-600 hover:bg-white hover:shadow-md'
                                                }`}
                                        >
                                            {area}
                                            {isCropped && <span className="ml-1 text-xs">✓</span>}
                                        </button>
                                    );
                                })}
                            </div>

                            {/* Dimensions */}
                            {/* <div className="grid grid-cols-2 gap-3 mb-4">
                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1">Width</label>
                                    <input type="number" className="w-full px-3 py-2 text-sm bg-white/80 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1">Height</label>
                                    <input type="number" className="w-full px-3 py-2 text-sm bg-white/80 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
                                </div>
                            </div> */}

                            {/* Aspect Ratio */}
                            {/* <div className="grid grid-cols-2 gap-3 mb-4">
                                    <div>
                                        <label className="block text-xs font-medium text-slate-600 mb-1">Aspect Ratio</label>
                                        <input type="text" value="1 : 1" readOnly className="w-full px-3 py-2 text-sm bg-slate-100 border border-slate-300 rounded-lg text-center" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-slate-600 mb-1">Apply Crop</label>
                                        <button className="w-full px-3 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg font-medium hover:shadow-lg hover:shadow-green-500/25 transition-all duration-300">
                                            Apply
                                        </button>
                                    </div>
                                </div> */}
                        </div>

                        {/* Image Correction */}
                        <div className="bg-white/60 backdrop-blur-md rounded-2xl border border-white/30 shadow-xl shadow-blue-500/10 p-6">
                            <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
                                <HiAdjustments className="w-5 h-5 text-indigo-600" />
                                Image Correction
                            </h3>

                            {/* Image Selection */}
                            {Object.keys(croppedImages).length > 0 && (
                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-slate-700 mb-3">Select Image to Adjust</label>
                                    <div className="grid grid-cols-2 gap-2">
                                        {Object.entries(croppedImages).map(([imageKey, imageUrl]) => (
                                            <div
                                                key={imageKey}
                                                className={`relative cursor-pointer rounded-lg border-2 transition-all duration-300 ${selectedImageForAdjustment === imageKey
                                                    ? 'border-blue-500 bg-blue-50 shadow-md'
                                                    : 'border-slate-200 bg-white hover:border-slate-300'
                                                    }`}
                                                onClick={() => {
                                                    setSelectedImageForAdjustment(imageKey);
                                                    const adjustments = imageAdjustments[imageKey] || { brightness: 0, contrast: 0, highlights: 0, shadow: 0 };
                                                    setBrightness(adjustments.brightness);
                                                    setContrast(adjustments.contrast);
                                                    setHighlights(adjustments.highlights);
                                                    setShadow(adjustments.shadow);
                                                }}
                                            >
                                                <div className="p-2">
                                                    <img
                                                        src={imageUrl}
                                                        alt={`Image ${imageKey.split('_')[1] || imageKey}`}
                                                        className="w-full h-16 object-cover rounded-md"
                                                    />
                                                    <div className="mt-1 text-center">
                                                        <span className="text-xs font-medium text-slate-600">
                                                            Image {imageKey.split('_')[1] || imageKey}
                                                        </span>
                                                    </div>
                                                </div>
                                                {/* Selection indicator */}
                                                {selectedImageForAdjustment === imageKey && (
                                                    <div className="absolute top-1 right-1 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                                                        <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                                        </svg>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Reset Button */}
                            {Object.keys(croppedImages).length > 0 && selectedImageForAdjustment && (
                                <div className="mb-4">
                                    <button
                                        onClick={() => {
                                            setBrightness(0);
                                            setContrast(0);
                                            setHighlights(0);
                                            setShadow(0);
                                            // Reset adjustments for selected image
                                            setImageAdjustments(prev => ({
                                                ...prev,
                                                [selectedImageForAdjustment]: { brightness: 0, contrast: 0, highlights: 0, shadow: 0 }
                                            }));
                                            // Apply reset to image
                                            if (originalImages[selectedImageForAdjustment]) {
                                                handleAdjustmentChange(selectedImageForAdjustment, 'brightness', 0);
                                            }
                                        }}
                                        className="w-full px-4 py-2 bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 text-white rounded-lg font-medium transition-all duration-300 flex items-center justify-center gap-2 shadow-md hover:shadow-lg"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                        </svg>
                                        Reset Filters
                                    </button>
                                </div>
                            )}

                            {Object.keys(croppedImages).length > 0 && selectedImageForAdjustment && (
                                <>
                                    {[
                                        { label: 'Brightness', value: brightness, setValue: setBrightness, color: 'from-red-200 to-orange-200', key: 'brightness' },
                                        { label: 'Contrast', value: contrast, setValue: setContrast, color: 'from-yellow-200 to-green-200', key: 'contrast' },
                                        { label: 'Highlights', value: highlights, setValue: setHighlights, color: 'from-blue-200 to-indigo-200', key: 'highlights' },
                                        { label: 'Shadow', value: shadow, setValue: setShadow, color: 'from-purple-200 to-pink-200', key: 'shadow' }
                                    ].map((item) => (
                                        <div key={item.label} className="mb-4">
                                            <label className="block text-sm font-medium text-slate-700 mb-2">{item.label}</label>
                                            <div className="flex items-center gap-3">
                                                <input
                                                    type="range"
                                                    min="-100"
                                                    max="100"
                                                    value={item.value}
                                                    onChange={(e) => {
                                                        const value = Number(e.target.value);
                                                        item.setValue(value);
                                                        // Apply to selected image
                                                        if (selectedImageForAdjustment) {
                                                            handleAdjustmentChange(selectedImageForAdjustment, item.key, value);
                                                        }
                                                    }}
                                                    className={`flex-1 h-2 bg-gradient-to-r ${item.color} rounded-lg appearance-none cursor-pointer slider`}
                                                />
                                                <input
                                                    type="text"
                                                    value={item.value > 0 ? `+${item.value}` : item.value.toString()}
                                                    onChange={(e) => {
                                                        const inputValue = e.target.value.replace('+', '');
                                                        const value = Number(inputValue);
                                                        if (!isNaN(value)) {
                                                            item.setValue(value);
                                                            // Apply to selected image
                                                            if (selectedImageForAdjustment) {
                                                                handleAdjustmentChange(selectedImageForAdjustment, item.key, value);
                                                            }
                                                        }
                                                    }}
                                                    className="w-20 px-2 py-1 text-sm bg-white/80 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-center"
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </>
                            )}

                            {Object.keys(croppedImages).length === 0 && (
                                <div className="text-center text-slate-500 py-8">
                                    <HiAdjustments className="w-12 h-12 mx-auto mb-2 text-slate-300" />
                                    <p>Add images to start adjusting</p>
                                </div>
                            )}
                        </div>


                        {/* Output PDF Layout */}
                        {/* <div className="bg-white/60 backdrop-blur-md rounded-2xl border border-white/30 shadow-xl shadow-blue-500/10 p-6">
                            <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
                                <HiDocumentText className="w-5 h-5 text-emerald-600" />
                                Output PDF Layout
                            </h3>

                            <div className="grid grid-cols-2 gap-2">
                                {[
                                    { key: 'left-right', label: 'Left & Right' },
                                    { key: 'top-bottom', label: 'Top & Bottom' }
                                ].map((option) => (
                                    <button
                                        key={option.key}
                                        onClick={() => {
                                            console.log('Layout changed to:', option.key);
                                            setLayout(option.key);
                                            // Reposition existing images immediately when layout changes
                                            repositionImagesForLayout(option.key);
                                        }}
                                        className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 ${layout === option.key
                                            ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-500/25'
                                            : 'bg-white/80 text-slate-600 hover:bg-white hover:shadow-md'
                                            }`}
                                    >
                                        {option.label}
                                    </button>
                                ))}
                            </div>
                        </div> */}
                    </div>
                </div>
            </div>

            {/* Download Button - Shows After Upload */}
            {imageUploaded && (
                <div className="relative z-10 p-6 flex justify-center">
                    <button className="px-12 py-4 bg-gradient-to-r from-slate-800 via-slate-700 to-slate-800 text-white rounded-2xl font-bold text-lg hover:shadow-2xl hover:shadow-slate-500/25 transition-all duration-500 flex items-center gap-3 group">
                        <HiDownload className="w-6 h-6 group-hover:scale-110 transition-transform duration-300" />
                        Download PDF
                    </button>
                </div>
            )}

            {/* Simple Cropper Modal */}
            {/* <SimpleCropper
                isOpen={isCropperOpen}
                onClose={() => setIsCropperOpen(false)}
                onCropComplete={handleCropComplete}
            /> */}
            <SampleBaseCropper
                isOpen={isCropperOpen}
                onCropComplete={handleCropComplete}
                onClose={() => setIsCropperOpen(false)}
            />

            {/* Custom Slider Styles */}
            <style jsx>{`
                .slider::-webkit-slider-thumb {
                    appearance: none;
                    height: 20px;
                    width: 20px;
                    border-radius: 50%;
                    background: linear-gradient(135deg, #3b82f6, #8b5cf6);
                    cursor: pointer;
                    box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
                    transition: all 0.3s ease;
                }
                .slider::-webkit-slider-thumb:hover {
                    transform: scale(1.1);
                    box-shadow: 0 6px 16px rgba(59, 130, 246, 0.4);
                }
                .slider::-moz-range-thumb {
                    height: 20px;
                    width: 20px;
                    border-radius: 50%;
                    background: linear-gradient(135deg, #3b82f6, #8b5cf6);
                    cursor: pointer;
                    border: none;
                    box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
                    transition: all 0.3s ease;
                }
                .slider::-moz-range-thumb:hover {
                    transform: scale(1.1);
                    box-shadow: 0 6px 16px rgba(59, 130, 246, 0.4);
                }
            `}</style>
        </div>
    );
}

export default CardPrinting;