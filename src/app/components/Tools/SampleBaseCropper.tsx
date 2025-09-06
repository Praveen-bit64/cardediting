"use client"
import { HiXMark, HiPhoto, HiDocument, HiDocumentDuplicate, HiChevronDown, HiChevronUp, HiCloudArrowUp } from "react-icons/hi2";
import { useCallback, useRef, useState, useEffect } from "react";
import ReactCrop, { centerCrop, Crop, makeAspectCrop, PixelCrop } from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";

const SampleBaseCropper = ({ isOpen, onClose, onCropComplete }: { isOpen: boolean, onClose: () => void, onCropComplete?: (croppedImageUrl: string, selectedOption: string) => void }) => {
    const [selectedCardType, setSelectedCardType] = useState("aadhar");
    const [selectedViewPoint, setSelectedViewPoint] = useState("landscape");
    const [selectedOptions, setSelectedOptions] = useState<string[]>(["photo"]);
    const [dimensions, setDimensions] = useState({ width: 100, height: 100 });
    const [showConfig, setShowConfig] = useState(true);
    const [selectedFile, setSelectedFile] = useState<File | null | string>(null);
    const [crop, setCrop] = useState<Crop>()
    const [completedCrop, setCompletedCrop] = useState<PixelCrop>()
    const [useCustomAspect, setUseCustomAspect] = useState(false);
    const imgRef = useRef<HTMLImageElement>(null)

    // Clear selected file when cropper opens
    useEffect(() => {
        if (isOpen) {
            setSelectedFile(null);
            setCrop(undefined);
            setCompletedCrop(undefined);
        }
    }, [isOpen]);

    const cardTypeOptions = [
        { value: "aadhar", label: "Aadhar Card", icon: "🆔" },
        { value: "pan", label: "PAN Card", icon: "💳" },
        { value: "driving", label: "Driving License", icon: "🚗" },
        { value: "passport", label: "Passport", icon: "📘" }
    ];

    const selectionOptions = [
        { value: "photo", label: "Photo", icon: HiPhoto },
        { value: "front", label: "Front", icon: HiDocument },
        { value: "back", label: "Back", icon: HiDocumentDuplicate }
    ];

    const handleOptionToggle = (optionValue: string) => {
        if (optionValue === "photo") {
            // If photo is selected, unselect front and back
            setSelectedOptions(["photo"]);
        } else {
            // If front or back is selected, unselect photo and toggle the selected option
            setSelectedOptions(prev => {
                const withoutPhoto = prev.filter(opt => opt !== "photo");
                if (prev.includes(optionValue)) {
                    // Remove the option if already selected
                    const newOptions = withoutPhoto.filter(opt => opt !== optionValue);
                    // If no options left, default to photo
                    return newOptions.length > 0 ? newOptions : ["photo"];
                } else {
                    // Add the option (photo will be automatically removed)
                    return [...withoutPhoto, optionValue];
                }
            });
        }
    };

    const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.addEventListener('load', () => {
                setSelectedFile(reader?.result?.toString() || '');
            })
            reader.readAsDataURL(file);
        }
    };

    const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        const file = event.dataTransfer.files[0];
        if (file) {
            setSelectedFile(file);
        }
    };

    const onImageLoad = useCallback((e: React.SyntheticEvent<HTMLImageElement>) => {
        const { width, height } = e.currentTarget;
        const aspectRatio = dimensions.width / dimensions.height;

        const cropWidth = Math.min(width * 0.8, 300);
        const cropHeight = cropWidth / aspectRatio;
        const cropX = (width - cropWidth) / 2;
        const cropY = (height - cropHeight) / 2;

        const crop = {
            unit: 'px' as const,
            x: cropX,
            y: cropY,
            width: cropWidth,
            height: cropHeight
        };

        setCrop(crop);
    }, [dimensions.width, dimensions.height]);

    // Update dimensions when viewpoint changes
    useEffect(() => {
        if (selectedViewPoint === 'landscape') {
            setDimensions(prev => prev.width > prev.height ? prev : { width: prev.height, height: prev.width });
        } else {
            setDimensions(prev => prev.height > prev.width ? prev : { width: prev.height, height: prev.width });
        }
    }, [selectedViewPoint]);

    // Update crop when dimensions change
    useEffect(() => {
        if (imgRef.current && selectedFile) {
            const { width, height } = imgRef.current;

            if (useCustomAspect) {
                // For custom aspect, create a free crop without aspect ratio constraint
                const cropWidth = Math.min(width * 0.8, 300);
                const cropHeight = Math.min(height * 0.8, 300);
                const cropX = (width - cropWidth) / 2;
                const cropY = (height - cropHeight) / 2;

                const newCrop = {
                    unit: 'px' as const,
                    x: cropX,
                    y: cropY,
                    width: cropWidth,
                    height: cropHeight
                };
                setCrop(newCrop);
            } else {
                // For default aspect, use the dimensions aspect ratio
                const aspectRatio = dimensions.width / dimensions.height;
                const cropWidth = Math.min(width * 0.8, 300);
                const cropHeight = cropWidth / aspectRatio;
                const cropX = (width - cropWidth) / 2;
                const cropY = (height - cropHeight) / 2;

                const newCrop = {
                    unit: 'px' as const,
                    x: cropX,
                    y: cropY,
                    width: cropWidth,
                    height: cropHeight
                };
                setCrop(newCrop);
            }
        }
    }, [dimensions.width, dimensions.height, selectedFile, useCustomAspect]);

    // Function to process the crop and generate cropped image
    const processCrop = useCallback(async () => {
        if (!imgRef.current || !completedCrop) {
            return;
        }

        const image = imgRef.current;
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        if (!ctx) {
            return;
        }

        // Get the actual image dimensions vs displayed dimensions
        const scaleX = image.naturalWidth / image.width;
        const scaleY = image.naturalHeight / image.height;

        // Calculate the actual crop coordinates on the original image
        const actualCropX = completedCrop.x * scaleX;
        const actualCropY = completedCrop.y * scaleY;
        const actualCropWidth = completedCrop.width * scaleX;
        const actualCropHeight = completedCrop.height * scaleY;

        // Set canvas dimensions to match the actual crop area
        canvas.width = actualCropWidth;
        canvas.height = actualCropHeight;

        // Draw the cropped portion of the image using actual coordinates
        ctx.drawImage(
            image,
            actualCropX,
            actualCropY,
            actualCropWidth,
            actualCropHeight,
            0,
            0,
            actualCropWidth,
            actualCropHeight
        );

        // Convert canvas to data URL
        const croppedDataUrl = canvas.toDataURL('image/png');

        // Pass to parent component with selected options
        if (onCropComplete) {
            // Pass the first selected option (or join them if multiple)
            const selectedOption = selectedOptions.length === 1 ? selectedOptions[0] : selectedOptions.join(',');
            onCropComplete(croppedDataUrl, selectedOption);
        }
    }, [completedCrop, onCropComplete, selectedOptions]);

    const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
    };
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-start justify-center p-3 animate-in fade-in duration-300">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl overflow-y-auto animate-in slide-in-from-bottom-4 duration-500">
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-indigo-50">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900">Sample Base Cropper</h2>
                        <p className="text-sm text-gray-600">Configure document cropping parameters</p>
                    </div>
                    <div className="flex items-center gap-3">
                        {/* Toggle Config Button */}
                        <button
                            onClick={() => setShowConfig(!showConfig)}
                            className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-600 bg-white rounded-lg border border-gray-300 hover:bg-gray-50 transition-all duration-200"
                        >
                            <span>{showConfig ? 'Hide Config' : 'Show Config'}</span>
                            {showConfig ? (
                                <HiChevronUp className="w-4 h-4" />
                            ) : (
                                <HiChevronDown className="w-4 h-4" />
                            )}
                        </button>
                        <button
                            onClick={onClose}
                            className="p-2 rounded-full hover:bg-gray-100 transition-all duration-200 group"
                        >
                            <HiXMark className="w-5 h-5 text-gray-500 group-hover:text-gray-700" />
                        </button>
                    </div>
                </div>

                {/* Configuration Content - Collapsible */}
                {showConfig && (
                    <div className="p-4 animate-in slide-in-from-top-2 duration-300">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            {/* Card Type Selection */}
                            <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                                    <label className="text-sm font-semibold text-gray-800">Card Type</label>
                                </div>
                                <div className="space-y-1.5">
                                    {cardTypeOptions.map((option) => (
                                        <label
                                            key={option.value}
                                            className={`flex items-center gap-2 p-2.5 rounded-lg border-2 cursor-pointer transition-all duration-200 hover:shadow-sm ${selectedCardType === option.value
                                                ? 'border-blue-500 bg-blue-50 shadow-sm'
                                                : 'border-gray-200 hover:border-gray-300'
                                                }`}
                                        >
                                            <input
                                                type="radio"
                                                name="cardType"
                                                value={option.value}
                                                checked={selectedCardType === option.value}
                                                onChange={(e) => setSelectedCardType(e.target.value)}
                                                className="sr-only"
                                            />
                                            <span className="text-lg">{option.icon}</span>
                                            <span className="text-sm font-medium text-gray-700">{option.label}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            {/* View Point Selection */}
                            <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                                    <label className="text-sm font-semibold text-gray-800">View Point</label>
                                </div>
                                <div className="space-y-1.5">
                                    <label className={`flex items-center gap-2 p-2.5 rounded-lg border-2 cursor-pointer transition-all duration-200 hover:shadow-sm ${selectedViewPoint === 'landscape'
                                        ? 'border-green-500 bg-green-50 shadow-sm'
                                        : 'border-gray-200 hover:border-gray-300'
                                        }`}>
                                        <input
                                            type="radio"
                                            name="viewPoint"
                                            value="landscape"
                                            checked={selectedViewPoint === 'landscape'}
                                            onChange={(e) => setSelectedViewPoint(e.target.value)}
                                            className="sr-only"
                                        />
                                        <div className="w-6 h-4 bg-gray-300 rounded border border-gray-400"></div>
                                        <span className="text-sm font-medium text-gray-700">Landscape</span>
                                    </label>
                                    <label className={`flex items-center gap-2 p-2.5 rounded-lg border-2 cursor-pointer transition-all duration-200 hover:shadow-sm ${selectedViewPoint === 'portrait'
                                        ? 'border-green-500 bg-green-50 shadow-sm'
                                        : 'border-gray-200 hover:border-gray-300'
                                        }`}>
                                        <input
                                            type="radio"
                                            name="viewPoint"
                                            value="portrait"
                                            checked={selectedViewPoint === 'portrait'}
                                            onChange={(e) => setSelectedViewPoint(e.target.value)}
                                            className="sr-only"
                                        />
                                        <div className="w-4 h-6 bg-gray-300 rounded border border-gray-400"></div>
                                        <span className="text-sm font-medium text-gray-700">Portrait</span>
                                    </label>
                                </div>
                            </div>

                            {/* Selection Options */}
                            <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 bg-purple-500 rounded-full"></div>
                                    <label className="text-sm font-semibold text-gray-800">Selection</label>
                                </div>
                                <div className="space-y-1.5">
                                    {selectionOptions.map((option) => {
                                        const IconComponent = option.icon;
                                        return (
                                            <label
                                                key={option.value}
                                                className={`flex items-center gap-2 p-2.5 rounded-lg border-2 cursor-pointer transition-all duration-200 hover:shadow-sm ${selectedOptions.includes(option.value)
                                                    ? 'border-purple-500 bg-purple-50 shadow-sm'
                                                    : 'border-gray-200 hover:border-gray-300'
                                                    }`}
                                            >
                                                <input
                                                    type="checkbox"
                                                    name="selection"
                                                    value={option.value}
                                                    checked={selectedOptions.includes(option.value)}
                                                    onChange={() => handleOptionToggle(option.value)}
                                                    className="sr-only"
                                                />
                                                <IconComponent className="w-4 h-4 text-gray-600" />
                                                <span className="text-sm font-medium text-gray-700">{option.label}</span>
                                            </label>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Dimensions */}
                            <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 bg-orange-500 rounded-full"></div>
                                    <label className="text-sm font-semibold text-gray-800">Dimensions</label>
                                </div>
                                <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                                    <div className="grid grid-cols-2 gap-2">
                                        <div className="space-y-1">
                                            <label className="text-xs font-medium text-gray-600">Width (px)</label>
                                            <input
                                                type="number"
                                                value={dimensions.width}
                                                onChange={(e) => setDimensions(prev => ({ ...prev, width: parseInt(e.target.value) || 0 }))}
                                                className="w-full p-2 text-sm rounded-md border border-gray-300 focus:ring-1 focus:ring-orange-500 focus:border-transparent transition-all duration-200"
                                                placeholder="413"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-xs font-medium text-gray-600">Height (px)</label>
                                            <input
                                                type="number"
                                                value={dimensions.height}
                                                onChange={(e) => setDimensions(prev => ({ ...prev, height: parseInt(e.target.value) || 0 }))}
                                                className="w-full p-2 text-sm rounded-md border border-gray-300 focus:ring-1 focus:ring-orange-500 focus:border-transparent transition-all duration-200"
                                                placeholder="626"
                                            />
                                        </div>
                                    </div>
                                    <div className="mt-2 p-2 bg-white rounded-md border border-gray-200">
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="text-gray-600">Aspect Ratio:</span>
                                            <span className="font-medium text-gray-800">
                                                {(dimensions.width / dimensions.height).toFixed(2)}:1
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Action Buttons */}
                <div className="flex items-center justify-end gap-3 p-4 pt-3 border-t border-gray-100">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 text-sm text-gray-600 font-medium rounded-lg border border-gray-300 hover:bg-gray-50 transition-all duration-200"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={processCrop}
                        disabled={!completedCrop}
                        className="px-6 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-medium rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Apply Crop
                    </button>
                </div>

                {/* Preview Section with File Upload */}
                <div className="p-4">
                    <div className="w-full bg-gray-50 rounded-lg border-2 border-dashed border-gray-300 min-h-[300px] relative overflow-hidden">
                        {selectedFile ? (
                            <div className="space-y-4">
                                {/* Aspect Toggle Button */}
                                <div className="flex justify-center mb-4">
                                    <button
                                        onClick={() => setUseCustomAspect(!useCustomAspect)}
                                        className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${useCustomAspect
                                            ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg'
                                            : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                                            }`}
                                    >
                                        {useCustomAspect ? 'Custom Aspect (Free)' : 'Default Aspect (Constrained)'}
                                    </button>
                                </div>

                                {/* Image with ReactCrop */}
                                <div className="flex justify-center">
                                    <ReactCrop
                                        crop={crop}
                                        onChange={(_, percentCrop) => setCrop(percentCrop)}
                                        onComplete={(c) => setCompletedCrop(c)}
                                        aspect={useCustomAspect ? undefined : dimensions.width / dimensions.height}
                                        minWidth={50}
                                        minHeight={50}
                                    >
                                        <img
                                            ref={imgRef}
                                            alt="Crop me"
                                            src={selectedFile}
                                            onLoad={onImageLoad}
                                            className="max-w-full max-h-96 rounded-lg shadow-lg"
                                        />
                                    </ReactCrop>
                                </div>

                                {/* Crop Info */}
                                {/* {completedCrop && (
                               <div className="text-center text-sm text-gray-600">
                                   <p>Crop Area: {Math.round(completedCrop.width)} × {Math.round(completedCrop.height)} pixels</p>
                                   <p>Position: ({Math.round(completedCrop.x)}, {Math.round(completedCrop.y)})</p>
                               </div>
                           )} */}
                            </div>
                        ) : (
                            <div
                                className="w-full h-full flex flex-col items-center justify-center p-6 cursor-pointer hover:bg-gray-100 transition-all duration-200"
                                onDrop={handleDrop}
                                onDragOver={handleDragOver}
                            >
                                <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mb-4 group-hover:bg-blue-200 transition-colors duration-200">
                                    <HiCloudArrowUp className="w-10 h-10 text-blue-600" />
                                </div>
                                <h3 className="text-lg font-semibold text-gray-800 mb-2">Upload Document Image</h3>
                                <p className="text-sm text-gray-600 mb-4 text-center max-w-sm">
                                    Drag and drop your image here, or click to browse files
                                </p>
                                <div className="flex flex-col sm:flex-row gap-3">
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleFileUpload}
                                        className="hidden"
                                        id="file-upload"
                                    />
                                    <label
                                        htmlFor="file-upload"
                                        className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-lg hover:shadow-xl cursor-pointer flex items-center gap-2"
                                    >
                                        <HiCloudArrowUp className="w-5 h-5" />
                                        Choose File
                                    </label>
                                    <button className="px-6 py-3 text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-all duration-200">
                                        Use Sample
                                    </button>
                                </div>
                                <p className="text-xs text-gray-500 mt-4">
                                    Supports: JPG, PNG, PDF • Max size: 10MB
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default SampleBaseCropper;