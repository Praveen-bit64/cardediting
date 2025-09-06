'use client'
import React, { useState, useRef, useCallback } from 'react'
import ReactCrop, { Crop, PixelCrop, centerCrop, makeAspectCrop } from 'react-image-crop'
import { CiCrop } from 'react-icons/ci'
import { HiX as HiXIcon } from 'react-icons/hi'
import 'react-image-crop/dist/ReactCrop.css'

interface SimpleCropperProps {
    isOpen: boolean
    onClose: () => void
    onCropComplete: (croppedImage: string) => void
}

const SimpleCropper: React.FC<SimpleCropperProps> = ({ isOpen, onClose, onCropComplete }) => {
    const [selectedImage, setSelectedImage] = useState<string | null>(null)
    const [cardType, setCardType] = useState<'landscape' | 'portrait'>('landscape')
    const [selection, setSelection] = useState<'photo' | 'front' | 'back'>('photo')
    const [cropWidth, setCropWidth] = useState(450)
    const [cropHeight, setCropHeight] = useState(956)

    // React Image Crop states
    const [crop, setCrop] = useState<Crop>()
    const [completedCrop, setCompletedCrop] = useState<PixelCrop>()
    const [scale, setScale] = useState(1)
    const [rotate, setRotate] = useState(0)

    const imgRef = useRef<HTMLImageElement>(null)
    const fileInputRef = useRef<HTMLInputElement>(null)

    const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0]
        if (file) {
            const reader = new FileReader()
            reader.onload = (e) => {
                setSelectedImage(e.target?.result as string)
                // Reset crop when new image is loaded
                setCrop(undefined)
                setCompletedCrop(undefined)
            }
            reader.readAsDataURL(file)
        }
    }

    const handleCardTypeChange = (type: 'landscape' | 'portrait') => {
        setCardType(type)
        if (type === 'portrait') {
            setCropWidth(956)
            setCropHeight(450)
        } else {
            setCropWidth(450)
            setCropHeight(956)
        }
    }

    // Function to create a centered crop with the specified aspect ratio
    const onImageLoad = useCallback((e: React.SyntheticEvent<HTMLImageElement>) => {
        const { width, height } = e.currentTarget
        const aspectRatio = cropWidth / cropHeight

        const crop = centerCrop(
            makeAspectCrop(
                {
                    unit: '%',
                    width: 80,
                },
                aspectRatio,
                width,
                height,
            ),
            width,
            height,
        )

        setCrop(crop)
    }, [cropWidth, cropHeight])

    const handleCrop = () => {
        if (selectedImage && completedCrop && imgRef.current) {
            const canvas = document.createElement('canvas')
            const ctx = canvas.getContext('2d')

            if (!ctx) return

            const scaleX = imgRef.current.naturalWidth / imgRef.current.width
            const scaleY = imgRef.current.naturalHeight / imgRef.current.height

            canvas.width = cropWidth
            canvas.height = cropHeight

            ctx.drawImage(
                imgRef.current,
                completedCrop.x * scaleX,
                completedCrop.y * scaleY,
                completedCrop.width * scaleX,
                completedCrop.height * scaleY,
                0,
                0,
                cropWidth,
                cropHeight
            )

            const croppedImageUrl = canvas.toDataURL('image/png')
            onCropComplete(croppedImageUrl)
            onClose()
        }
    }

    if (!isOpen) return null

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-200">
                    <h2 className="text-2xl font-bold text-gray-800">CROPPER</h2>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                    >
                        <HiXIcon className="w-6 h-6 text-gray-600" />
                    </button>
                </div>

                {/* Controls Section */}
                <div className="p-6 border-b border-gray-200">
                    <div className="grid grid-cols-3 gap-8">
                        {/* Card Type Selection */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-3">Select Card Type</label>
                            <select
                                value={cardType}
                                onChange={(e) => handleCardTypeChange(e.target.value as 'landscape' | 'portrait')}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            >
                                <option value="landscape">Landscape</option>
                                <option value="portrait">Portrait</option>
                            </select>
                        </div>

                        {/* Selection Type */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-3">Selection</label>
                            <div className="flex gap-2">
                                {(['photo', 'front', 'back'] as const).map((type) => (
                                    <button
                                        key={type}
                                        onClick={() => setSelection(type)}
                                        className={`px-4 py-2 rounded-lg font-medium transition-colors ${selection === type
                                            ? 'bg-blue-600 text-white'
                                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                            }`}
                                    >
                                        {type.charAt(0).toUpperCase() + type.slice(1)}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Dimensions */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-3">Dimension</label>
                            <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                    <span className="text-sm text-gray-600">Width:</span>
                                    <input
                                        type="number"
                                        value={cropWidth}
                                        onChange={(e) => setCropWidth(Number(e.target.value))}
                                        className="w-20 p-2 border border-gray-300 rounded-lg text-center"
                                    />
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-sm text-gray-600">Height:</span>
                                    <input
                                        type="number"
                                        value={cropHeight}
                                        onChange={(e) => setCropHeight(Number(e.target.value))}
                                        className="w-20 p-2 border border-gray-300 rounded-lg text-center"
                                    />
                                </div>
                                <button
                                    onClick={handleCrop}
                                    disabled={!completedCrop}
                                    className={`w-full mt-2 px-4 py-2 rounded-lg transition-colors flex items-center justify-center gap-2 ${completedCrop
                                        ? 'bg-green-600 text-white hover:bg-green-700'
                                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                        }`}
                                >
                                    <CiCrop className="w-4 h-4" />
                                    Apply Crop
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Preview Section */}
                <div className="p-6">
                    {!selectedImage ? (
                        <div className="text-center py-12">
                            <div className="mb-4">
                                <CiCrop className="w-16 h-16 text-gray-400 mx-auto" />
                            </div>
                            <p className="text-gray-500 mb-4">No image selected</p>
                            <button
                                onClick={() => fileInputRef.current?.click()}
                                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                            >
                                Select Image
                            </button>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                onChange={handleImageUpload}
                                className="hidden"
                            />
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {/* Image with ReactCrop */}
                            <div className="flex justify-center">
                                <ReactCrop
                                    crop={crop}
                                    onChange={(_, percentCrop) => setCrop(percentCrop)}
                                    onComplete={(c) => setCompletedCrop(c)}
                                    aspect={cropWidth / cropHeight}
                                    minWidth={50}
                                    minHeight={50}
                                >
                                    <img
                                        ref={imgRef}
                                        alt="Crop me"
                                        src={selectedImage}
                                        style={{ transform: `scale(${scale}) rotate(${rotate}deg)` }}
                                        onLoad={onImageLoad}
                                        className="max-w-full max-h-96 rounded-lg shadow-lg"
                                    />
                                </ReactCrop>
                            </div>

                            {/* Crop Info */}
                            {completedCrop && (
                                <div className="text-center text-sm text-gray-600">
                                    <p>Crop Area: {Math.round(completedCrop.width)} × {Math.round(completedCrop.height)} pixels</p>
                                    <p>Position: ({Math.round(completedCrop.x)}, {Math.round(completedCrop.y)})</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default SimpleCropper
