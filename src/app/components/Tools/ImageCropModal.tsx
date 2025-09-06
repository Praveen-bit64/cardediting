'use client';

import { useState, useEffect } from 'react';
import { HiScissors, HiPhoto, HiDocumentText, } from 'react-icons/hi2';
import {
    HiX,
    HiAdjustments
} from 'react-icons/hi'
import TestCropping from './TestCropping';
const ImageCropModal = () => {
    const [cardType, setCardType] = useState('Aadhaar');
    const [selection, setSelection] = useState<string[]>(['photo']);
    const [dimensions, setDimensions] = useState({ width: 260, height: 160 });
    const [cardOrientation, setCardOrientation] = useState<'landscape' | 'portrait'>('landscape');

    useEffect(() => {
        if (cardOrientation === 'portrait') {
            setDimensions(prev => ({ width: prev.height, height: prev.width }));
        } else {
            setDimensions(prev => ({ width: 260, height: 160 }));
        }
    }, [cardOrientation]);

    const cardTypes = [
        { value: 'Aadhaar', label: 'Aadhaar Card', icon: HiDocumentText },
        { value: 'PAN', label: 'PAN Card', icon: HiDocumentText },
        { value: 'Driving License', label: 'Driving License', icon: HiDocumentText },
        { value: 'Custom', label: 'Custom Size', icon: HiAdjustments }
    ];

    const selectionOptions = [
        { value: 'photo', label: 'Photo', icon: HiPhoto },
        { value: 'front', label: 'Front', icon: HiDocumentText },
        { value: 'back', label: 'Back', icon: HiDocumentText }
    ];

    const handleSelectionChange = (value: string) => {
        if (value === 'photo') {
            // If photo is selected, unselect front and back
            setSelection(['photo']);
        } else {
            // If front or back is selected
            if (selection.includes(value)) {
                // Remove the value if already selected
                setSelection(prev => prev.filter(item => item !== value));
            } else {
                // Add the value and remove photo if it exists
                setSelection(prev => prev.filter(item => item !== 'photo').concat(value));
            }
        }
    };

    return (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm min-h-screen z-50 flex justify-center items-start py-8 overflow-y-auto">
            {/* Background Pattern */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(59,130,246,0.1),transparent_50%)] pointer-events-none"></div>
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(147,51,234,0.1),transparent_50%)] pointer-events-none"></div>

            <div className="relative z-10 w-full max-w-4xl bg-white/80 backdrop-blur-xl rounded-2xl border border-white/40 shadow-2xl shadow-blue-500/20 p-6">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/25">
                            <HiScissors className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold bg-gradient-to-r from-slate-800 via-blue-700 to-purple-700 bg-clip-text text-transparent">
                                Image Crop Tool
                            </h2>
                            <p className="text-slate-500 text-xs">Configure cropping settings for your ID cards</p>
                        </div>
                    </div>
                    <button className="w-8 h-8 bg-gradient-to-br from-slate-100 to-slate-200 rounded-lg flex items-center justify-center hover:from-slate-200 hover:to-slate-300 transition-all duration-300 shadow-md hover:shadow-lg">
                        <HiX className="w-4 h-4 text-slate-600" />
                    </button>
                </div>

                {/* Main Form */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Card Type Selection */}
                    <div className="space-y-3">
                        <label className="text-xs font-semibold text-slate-700 flex items-center gap-2">
                            <HiDocumentText className="w-3 h-3 text-blue-600" />
                            Card Type
                        </label>
                        <select
                            value={cardType}
                            onChange={(e) => setCardType(e.target.value)}
                            className="w-full rounded-lg p-2.5 border border-slate-200 bg-white/60 backdrop-blur-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-300 shadow-sm hover:shadow-md text-sm"
                        >
                            {cardTypes.map((type) => (
                                <option key={type.value} value={type.value}>
                                    {type.label}
                                </option>
                            ))}
                        </select>
                    </div>
                    {/* Card View/Orientation */}
                    <div className="space-y-3">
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
                    {/* Selection Type */}
                    <div className="space-y-3">
                        <label className="text-xs font-semibold text-slate-700 flex items-center gap-2">
                            <HiPhoto className="w-3 h-3 text-purple-600" />
                            Selection Type
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                            {selectionOptions.map((option) => (
                                <label key={option.value} className="relative cursor-pointer group">
                                    <input
                                        type="checkbox"
                                        name="selection"
                                        value={option.value}
                                        checked={selection.includes(option.value)}
                                        onChange={() => handleSelectionChange(option.value)}
                                        className="sr-only"
                                    />
                                    <div className={`w-full p-2.5 rounded-lg border-2 transition-all duration-300 text-center ${selection.includes(option.value)
                                        ? 'border-blue-500 bg-blue-50 shadow-md shadow-blue-500/20'
                                        : 'border-slate-200 bg-white/60 hover:border-blue-300 hover:bg-blue-50/30'
                                        }`}>
                                        <div className={`w-4 h-4 mx-auto mb-1.5 transition-colors duration-300 ${selection.includes(option.value)
                                            ? 'text-blue-600'
                                            : 'text-slate-400 group-hover:text-blue-500'
                                            }`}>
                                            <option.icon />
                                        </div>
                                        <span className={`text-xs font-medium transition-colors duration-300 ${selection.includes(option.value)
                                            ? 'text-blue-700'
                                            : 'text-slate-600 group-hover:text-slate-800'
                                            }`}>
                                            {option.label}
                                        </span>
                                    </div>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Dimensions */}
                    {/* <div className="space-y-3">
                        <label className="text-xs font-semibold text-slate-700 flex items-center gap-2">
                            <HiAdjustments className="w-3 h-3 text-indigo-600" />
                            Dimensions (px)
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                            <div>
                                <input
                                    type="number"
                                    name="width"
                                    id="width"
                                    value={dimensions.width}
                                    onChange={(e) => setDimensions(prev => ({ ...prev, width: parseInt(e.target.value) || 0 }))}
                                    placeholder="Width"
                                    className="w-full rounded-lg p-2.5 border border-slate-200 bg-white/60 backdrop-blur-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-300 shadow-sm hover:shadow-md text-sm text-center"
                                />
                            </div>
                            <div>
                                <input
                                    type="number"
                                    name="height"
                                    id="height"
                                    value={dimensions.height}
                                    onChange={(e) => setDimensions(prev => ({ ...prev, height: parseInt(e.target.value) || 0 }))}
                                    placeholder="Height"
                                    className="w-full rounded-lg p-2.5 border border-slate-200 bg-white/60 backdrop-blur-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-300 shadow-sm hover:shadow-md text-sm text-center"
                                />
                            </div>
                        </div>
                    </div> */}

                    {/* Apply Button */}
                    {/* <div className="space-y-3">
                        <label className="text-xs font-semibold text-slate-700 opacity-0">
                            Action
                        </label>
                        <button className="w-full rounded-lg p-2.5 bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 text-white font-semibold shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/30 hover:scale-105 transition-all duration-300 transform text-sm">
                            Apply Settings
                        </button>
                    </div> */}
                </div>

                {/* Preview Section */}
                <div className="mt-6 p-4 bg-gradient-to-br from-slate-50 to-blue-50/30 rounded-xl border border-white/40">
                    <h3 className="text-base font-semibold text-slate-800 mb-3 flex items-center gap-2">
                        <HiPhoto className="w-4 h-4 text-blue-600" />
                        Image Cropping Tool
                    </h3>
                    <div className="bg-white/60 backdrop-blur-sm rounded-lg border border-white/40 p-4">
                        <TestCropping width={dimensions.width} height={dimensions.height} />
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ImageCropModal;