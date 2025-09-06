'use client'
import React, { useState, useRef, useEffect } from 'react'
import ReactCrop, {
    centerCrop,
    makeAspectCrop,
    Crop,
    PixelCrop,
    convertToPixelCrop,
} from 'react-image-crop'
import { canvasPreview } from './canvasPreview'
import { useDebounceEffect } from './useDebounceEffect'

import 'react-image-crop/dist/ReactCrop.css'

// Creates a centered crop area with a specific aspect ratio
function centerAspectCrop(
    mediaWidth: number,
    mediaHeight: number,
    aspect: number,
) {
    return centerCrop(
        makeAspectCrop(
            {
                unit: '%',
                width: 90,
            },
            aspect,
            mediaWidth,
            mediaHeight,
        ),
        mediaWidth,
        mediaHeight,
    )
}

const TestCropping = ({ width, height }: { width: number; height: number }) => {
    const [imgSrc, setImgSrc] = useState('')
    const previewCanvasRef = useRef<HTMLCanvasElement>(null)
    const imgRef = useRef<HTMLImageElement>(null)
    const hiddenAnchorRef = useRef<HTMLAnchorElement>(null)
    const blobUrlRef = useRef('')
    const [crop, setCrop] = useState<Crop>()
    const [completedCrop, setCompletedCrop] = useState<PixelCrop>()
    const [scale, setScale] = useState(1)
    const [rotate, setRotate] = useState(0)
    const [aspect, setAspect] = useState<number | undefined>(16 / 9)

    // Add new state for pixel-based crop dimensions
    const [cropWidth, setCropWidth] = useState<number>(width)
    const [cropHeight, setCropHeight] = useState<number>(height)
    const [usePixelDimensions, setUsePixelDimensions] = useState<boolean>(false)

    // Add this state for card orientation
    const [cardOrientation, setCardOrientation] = useState<'landscape' | 'portrait'>('landscape');

    // Add a toggle state near the top of the component:
    const [showControls, setShowControls] = useState(false)

    // Add this state near the top of the component
    const [croppedImage, setCroppedImage] = useState<string | null>(null);

    // Update crop dimensions when props change
    useEffect(() => {
        setCropWidth(width)
        setCropHeight(height)

        // If there's an image loaded, update the crop with new dimensions
        if (imgRef.current && imgSrc) {
            const newCrop = createPixelCrop(width, height)
            setCrop(newCrop)
            // Also update the completed crop for preview
            if (imgRef.current) {
                const { width: imgWidth, height: imgHeight } = imgRef.current
                setCompletedCrop(convertToPixelCrop(newCrop, imgWidth, imgHeight))
            }
        }
    }, [width, height, imgSrc])

    // Add this effect to automatically adjust dimensions based on orientation
    useEffect(() => {
        if (cardOrientation === 'portrait') {
            setCropWidth(cropHeight);
            setCropHeight(cropWidth);
        } else {
            setCropWidth(260);
            setCropHeight(160);
        }
    }, [cardOrientation, cropWidth, cropHeight]);

    function onSelectFile(e: React.ChangeEvent<HTMLInputElement>) {
        if (e.target.files && e.target.files.length > 0) {
            setCrop(undefined)
            const reader = new FileReader()
            reader.addEventListener('load', () =>
                setImgSrc(reader.result?.toString() || ''),
            )
            reader.readAsDataURL(e.target.files[0])
        }
    }

    function onImageLoad(e: React.SyntheticEvent<HTMLImageElement>) {
        if (aspect) {
            const { width: imgWidth, height: imgHeight } = e.currentTarget
            setCrop(centerAspectCrop(imgWidth, imgHeight, aspect))
        } else if (usePixelDimensions) {
            // If using pixel dimensions, create crop with current width/height props
            const newCrop = createPixelCrop(width, height)
            setCrop(newCrop)
        }
    }

    async function onDownloadCropClick() {
        const image = imgRef.current
        const previewCanvas = previewCanvasRef.current
        if (!image || !previewCanvas || !completedCrop) {
            throw new Error('Crop canvas does not exist')
        }

        const scaleX = image.naturalWidth / image.width
        const scaleY = image.naturalHeight / image.height

        const offscreen = new OffscreenCanvas(
            completedCrop.width * scaleX,
            completedCrop.height * scaleY,
        )
        const ctx = offscreen.getContext('2d')
        if (!ctx) {
            throw new Error('No 2d context')
        }

        ctx.drawImage(
            previewCanvas,
            0,
            0,
            previewCanvas.width,
            previewCanvas.height,
            0,
            0,
            offscreen.width,
            offscreen.height,
        )

        const blob = await offscreen.convertToBlob({
            type: 'image/png',
        })

        if (blobUrlRef.current) {
            URL.revokeObjectURL(blobUrlRef.current)
        }
        blobUrlRef.current = URL.createObjectURL(blob)

        if (hiddenAnchorRef.current) {
            hiddenAnchorRef.current.href = blobUrlRef.current
            hiddenAnchorRef.current.click()
        }
    }

    useDebounceEffect(
        async () => {
            if (
                completedCrop?.width &&
                completedCrop?.height &&
                imgRef.current &&
                previewCanvasRef.current
            ) {
                canvasPreview(
                    imgRef.current,
                    previewCanvasRef.current,
                    completedCrop,
                    scale,
                    rotate,
                )
            }
        },
        100,
        [completedCrop, scale, rotate],
    )

    function handleToggleAspectClick() {
        if (aspect) {
            setAspect(undefined)
        } else {
            setAspect(16 / 9)

            if (imgRef.current) {
                const { width, height } = imgRef.current
                const newCrop = centerAspectCrop(width, height, 16 / 9)
                setCrop(newCrop)
                setCompletedCrop(convertToPixelCrop(newCrop, width, height))
            }
        }
    }

    /**
     * Creates a crop with specific pixel dimensions
     */
    function createPixelCrop(width: number, height: number): Crop {
        if (!imgRef.current) return { unit: '%', x: 0, y: 0, width: 0, height: 0 }

        const img = imgRef.current
        const imgWidth = img.width
        const imgHeight = img.height

        // Calculate percentage values based on pixel dimensions
        const widthPercent = (width / imgWidth) * 100
        const heightPercent = (height / imgHeight) * 100

        // Center the crop
        const x = (100 - widthPercent) / 2
        const y = (100 - heightPercent) / 2

        return {
            unit: '%',
            x,
            y,
            width: widthPercent,
            height: heightPercent,
        }
    }

    /**
     * Applies the pixel-based crop dimensions
     */
    function applyPixelCrop() {
        if (imgRef.current) {
            const newCrop = createPixelCrop(cropWidth, cropHeight)
            setCrop(newCrop)
            setAspect(undefined) // Disable aspect ratio constraint
        }
    }

    /**
     * Updates crop when pixel dimensions change
     */
    function handlePixelDimensionChange() {
        if (usePixelDimensions && imgRef.current) {
            applyPixelCrop()
        }
    }

    const applyCrop = async () => {
        if (!imgRef.current || !completedCrop) return;

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const { naturalWidth, naturalHeight } = imgRef.current;
        const scaleX = naturalWidth / imgRef.current.width;
        const scaleY = naturalHeight / imgRef.current.height;

        canvas.width = completedCrop.width * scaleX;
        canvas.height = completedCrop.height * scaleY;

        ctx.drawImage(
            imgRef.current,
            completedCrop.x * scaleX,
            completedCrop.y * scaleY,
            completedCrop.width * scaleX,
            completedCrop.height * scaleY,
            0,
            0,
            canvas.width,
            canvas.height
        );

        const croppedDataUrl = canvas.toDataURL('image/png');
        setCroppedImage(croppedDataUrl);
    };

    return (
        <div className="space-y-4">
            {/* File Upload */}
            <div className="flex flex-col space-y-2">
                <label className="text-sm font-medium text-slate-700">Upload Image</label>
                <input
                    type="file"
                    accept="image/*"
                    onChange={onSelectFile}
                    className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 transition-colors"
                />
            </div>

            {/* Compact toolbar */}
            {imgSrc && (
                <div className="flex items-center justify-between gap-2 mb-3 sticky top-0 z-10 bg-white/80 backdrop-blur supports-[backdrop-filter]:backdrop-blur rounded-md p-2 border border-slate-200">
                    <button
                        onClick={handleToggleAspectClick}
                        className="px-3 py-1.5 text-xs font-medium rounded-md border border-slate-200 bg-white hover:bg-slate-50"
                    >
                        {aspect ? 'Free Crop' : '16:9'}
                    </button>

                    <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-500">W×H: {cropWidth}×{cropHeight}</span>
                        <button
                            onClick={() => setShowControls((v) => !v)}
                            className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-full transition-all
                                ${showControls
                                    ? 'bg-blue-600 text-white shadow-md hover:bg-blue-700'
                                    : 'bg-blue-50 text-blue-700 border border-blue-200 shadow-sm hover:bg-blue-100'
                                }`}
                            title={showControls ? 'Hide advanced controls' : 'Show advanced controls'}
                        >
                            <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                                <path fillRule="evenodd" d="M10 3a1 1 0 01.894.553l5 10A1 1 0 0115 15H5a1 1 0 01-.894-1.447l5-10A1 1 0 0110 3zm0 4a1 1 0 100 2 1 1 0 000-2zm-1 6a1 1 0 102 0v-2a1 1 0 10-2 0v2z" clipRule="evenodd" />
                            </svg>
                            {showControls ? 'Hide Controls' : 'Show Controls'}
                        </button>
                    </div>
                </div>
            )}

            {/* Controls */}
            {imgSrc && showControls && (
                <div className="space-y-3 p-3 bg-white rounded-lg border border-slate-200">
                    {/* Reduce internal paddings and spacing in all control cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="bg-white rounded-lg p-3 border border-slate-200">
                            <div className="flex items-center gap-2 mb-3">
                                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                                    <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                                    </svg>
                                </div>
                                <div className="flex-1">
                                    <label className="text-sm font-medium text-slate-700">Scale</label>
                                    <div className="text-lg font-bold text-blue-600">{scale.toFixed(1)}x</div>
                                </div>
                            </div>
                            <input
                                type="range"
                                step="0.1"
                                min="0.1"
                                max="3"
                                value={scale}
                                onChange={(e) => setScale(Number(e.target.value))}
                                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer slider"
                            />
                            <div className="flex justify-between text-xs text-slate-400 mt-2">
                                <span className="bg-slate-100 px-2 py-1 rounded">0.1x</span>
                                <span className="bg-slate-100 px-2 py-1 rounded">3x</span>
                            </div>
                        </div>

                        {/* Rotate Control */}
                        <div className="bg-white rounded-lg p-3 border border-slate-200">
                            <div className="flex items-center gap-2 mb-3">
                                <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                                    <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                    </svg>
                                </div>
                                <div className="flex-1">
                                    <label className="text-sm font-medium text-slate-700">Rotate</label>
                                    <div className="text-lg font-bold text-green-600">{rotate}°</div>
                                </div>
                            </div>
                            <input
                                type="range"
                                value={rotate}
                                min="-180"
                                max="180"
                                onChange={(e) => setRotate(Number(e.target.value))}
                                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer slider"
                            />
                            <div className="flex justify-between text-xs text-slate-400 mt-2">
                                <span className="bg-slate-100 px-2 py-1 rounded">-180°</span>
                                <span className="bg-slate-100 px-2 py-1 rounded">180°</span>
                            </div>
                        </div>
                    </div>

                    {/* Pixel-based Crop Controls */}
                    <div className="bg-white rounded-lg p-3 border border-slate-200">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                                <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                                </svg>
                            </div>
                            <div className="flex-1">
                                <h5 className="text-sm font-medium text-slate-700">Pixel Dimensions</h5>
                                <p className="text-xs text-slate-500">Set exact crop size in pixels</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={usePixelDimensions}
                                    onChange={(e) => setUsePixelDimensions(e.target.checked)}
                                    className="sr-only peer"
                                />
                                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                            </label>
                        </div>

                        {usePixelDimensions && (
                            <div className="space-y-4 animate-in slide-in-from-top-2 duration-200">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-xs font-medium text-slate-600 flex items-center gap-1">
                                            <svg className="w-3 h-3 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                                            </svg>
                                            Width
                                        </label>
                                        <div className="relative">
                                            <input
                                                type="number"
                                                value={cropWidth}
                                                onChange={(e) => setCropWidth(Number(e.target.value))}
                                                onBlur={handlePixelDimensionChange}
                                                min="50"
                                                max="4000"
                                                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white/80"
                                                placeholder="400"
                                            />
                                            <span className="absolute right-3 top-2 text-xs text-slate-400">px</span>
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-medium text-slate-600 flex items-center gap-1">
                                            <svg className="w-3 h-3 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                            </svg>
                                            Height
                                        </label>
                                        <div className="relative">
                                            <input
                                                type="number"
                                                value={cropHeight}
                                                onChange={(e) => setCropHeight(Number(e.target.value))}
                                                onBlur={handlePixelDimensionChange}
                                                min="50"
                                                max="4000"
                                                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white/80"
                                                placeholder="300"
                                            />
                                            <span className="absolute right-3 top-2 text-xs text-slate-400">px</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex gap-3">
                                    <button
                                        onClick={applyPixelCrop}
                                        className="flex-1 px-4 py-2 text-sm font-medium text-white bg-purple-600 rounded-lg hover:bg-purple-700 focus:ring-4 focus:ring-purple-200 transition-all duration-200 transform hover:scale-105 active:scale-95"
                                    >
                                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                        </svg>
                                        Apply Dimensions
                                    </button>
                                    <button
                                        onClick={() => {
                                            setCropWidth(400)
                                            setCropHeight(300)
                                            handlePixelDimensionChange()
                                        }}
                                        className="px-4 py-2 text-sm font-medium text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200 focus:ring-4 focus:ring-slate-200 transition-all duration-200"
                                    >
                                        Reset
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Aspect Ratio Toggle */}
                    <div className="bg-white rounded-lg p-3 border border-slate-200">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                                <svg className="w-4 h-4 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                                </svg>
                            </div>
                            <div className="flex-1">
                                <h5 className="text-sm font-medium text-slate-700">Aspect Ratio</h5>
                                <p className="text-xs text-slate-500">
                                    {aspect ? 'Fixed 16:9 ratio' : 'Free-form cropping'}
                                </p>
                            </div>
                            <button
                                onClick={handleToggleAspectClick}
                                className={`px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 transform hover:scale-105 active:scale-95 ${aspect
                                    ? 'text-orange-600 bg-orange-50 border border-orange-200 hover:bg-orange-100 focus:ring-4 focus:ring-orange-200'
                                    : 'text-slate-600 bg-slate-50 border border-slate-200 hover:bg-slate-100 focus:ring-4 focus:ring-slate-200'
                                    }`}
                            >
                                {aspect ? 'Free Crop' : '16:9 Ratio'}
                            </button>
                        </div>
                    </div>

                    {/* Card View/Orientation */}
                    <div className="bg-white rounded-lg p-3 border border-slate-200">
                        <label className="text-xs font-semibold text-slate-700 flex items-center gap-2">
                            <svg className="w-3 h-3 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                            </svg>
                            Card Orientation
                        </label>
                        <select
                            value={cardOrientation}
                            onChange={(e) => setCardOrientation(e.target.value as 'landscape' | 'portrait')}
                            className="w-full rounded-lg p-2.5 border border-slate-200 bg-white/60 backdrop-blur-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-300 shadow-sm hover:shadow-md text-sm"
                        >
                            <option value="landscape">Landscape (260×160)</option>
                            <option value="portrait">Portrait (160×260)</option>
                        </select>
                    </div>
                </div>
            )}

            {/* Cropping Interface */}
            {imgSrc && (
                <div className="border border-slate-200 rounded-lg overflow-hidden bg-white mb-3">
                    <ReactCrop
                        crop={crop}
                        onChange={(_, percentCrop) => setCrop(percentCrop)}
                        onComplete={(c) => setCompletedCrop(c)}
                        aspect={aspect}
                        minHeight={50}
                        className="max-w-full"
                    >
                        <img
                            ref={imgRef}
                            alt="Crop me"
                            src={imgSrc}
                            style={{ transform: `scale(${scale}) rotate(${rotate}deg)` }}
                            onLoad={onImageLoad}
                            className="max-w-full h-auto"
                        />
                    </ReactCrop>
                </div>
            )}

            {/* Hidden download link */}
            <a
                href="#hidden"
                ref={hiddenAnchorRef}
                download
                style={{
                    position: 'absolute',
                    top: '-200vh',
                    visibility: 'hidden',
                }}
            >
                Hidden download
            </a>

            {imgSrc && completedCrop && (
                <div className="flex items-center justify-center gap-3 mb-3">
                    <button
                        onClick={applyCrop}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 focus:ring-4 focus:ring-green-200 transition-all duration-200 transform hover:scale-105 active:scale-95"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Apply Crop
                    </button>

                    {croppedImage && (
                        <div className="text-sm text-green-600 font-medium">
                            ✓ Crop applied successfully!
                        </div>
                    )}
                </div>
            )}

            {croppedImage && (
                <div className="mt-4 p-4 bg-green-50 rounded-lg border border-green-200">
                    <h4 className="text-sm font-medium text-green-800 mb-2">Cropped Result</h4>
                    <img
                        src={croppedImage}
                        alt="Cropped result"
                        className="max-w-full h-auto rounded border border-green-300"
                    />
                    <div className="mt-2 text-xs text-green-600">
                        Final size: {Math.round(completedCrop?.width || 0)} × {Math.round(completedCrop?.height || 0)}px
                    </div>
                </div>
            )}
        </div>
    )
}

export default TestCropping