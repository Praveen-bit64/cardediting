import {
    HiHome,
    HiCog,
    HiUser,
    HiWrenchScrewdriver,
    HiArrowRightOnRectangle,
    HiPrinter,
    HiPhoto,
    HiDocumentText,
    HiPencil,
    HiScissors,
    HiFunnel,
    HiArrowsPointingOut
} from 'react-icons/hi2';

const Sidebar = () => {
    return (
        <div className="w-[30%] min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/30 backdrop-blur-xl border-r border-white/20 shadow-2xl relative overflow-hidden">
            {/* Background Pattern */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(59,130,246,0.1),transparent_50%)] pointer-events-none"></div>
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(147,51,234,0.1),transparent_50%)] pointer-events-none"></div>

            {/* Header */}
            <div className="relative z-10 p-8 border-b border-white/20 bg-white/40 backdrop-blur-md">
                <div className="flex items-center justify-center">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/25">
                        <span className="text-white text-xl font-bold">H</span>
                    </div>
                    <div className="ml-4">
                        <h1 className="text-2xl font-bold bg-gradient-to-r from-slate-800 via-blue-700 to-purple-700 bg-clip-text text-transparent">Hubstar</h1>
                        <p className="text-xs text-slate-500 font-medium">Dashboard</p>
                    </div>
                </div>
            </div>

            {/* Navigation */}
            <div className="relative z-10 p-6">
                <ul className="w-full flex flex-col gap-4">
                    <li className="group">
                        <div className="flex items-center gap-4 px-5 py-4 rounded-2xl hover:bg-white/60 hover:shadow-lg hover:shadow-blue-500/10 cursor-pointer transition-all duration-500 border border-transparent hover:border-white/30 backdrop-blur-sm">
                            <div className="w-10 h-10 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                                <HiHome className="w-5 h-5 text-slate-600 group-hover:text-blue-600 transition-colors duration-300" />
                            </div>
                            <span className="text-slate-700 font-semibold group-hover:text-slate-900 transition-colors duration-300">Dashboard</span>
                        </div>
                    </li>

                    <li className="group">
                        <div className="flex flex-col gap-3 px-5 py-4 rounded-2xl hover:bg-white/60 hover:shadow-lg hover:shadow-blue-500/10 cursor-pointer transition-all duration-500 border border-transparent hover:border-white/30 backdrop-blur-sm">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                                    <HiWrenchScrewdriver className="w-5 h-5 text-slate-600 group-hover:text-blue-600 transition-colors duration-300" />
                                </div>
                                <span className="text-slate-700 font-semibold group-hover:text-slate-900 transition-colors duration-300">Tools</span>
                            </div>

                            <ul className="ml-8 space-y-2">
                                <li className="group/sub">
                                    <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-gradient-to-r from-blue-500/10 to-blue-600/10 border border-blue-200/50 shadow-lg shadow-blue-500/20 cursor-pointer transition-all duration-300">
                                        <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center shadow-md">
                                            <HiPrinter className="w-4 h-4 text-white" />
                                        </div>
                                        <span className="text-blue-700 font-semibold text-sm">Card Printing</span>
                                    </div>
                                </li>

                                {[
                                    { icon: HiPhoto, label: 'Image Processing' },
                                    { icon: HiDocumentText, label: 'PDF Generation' },
                                    { icon: HiPencil, label: 'Image Editing' },
                                    { icon: HiScissors, label: 'Image Cropping' },
                                    { icon: HiFunnel, label: 'Image Filtering' },
                                    { icon: HiArrowsPointingOut, label: 'Image Resizing' }
                                ].map((item, index) => (
                                    <li key={index} className="group/sub">
                                        <div className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/60 hover:shadow-md cursor-pointer transition-all duration-300 border border-transparent hover:border-white/30">
                                            <div className="w-8 h-8 bg-gradient-to-br from-slate-400/20 to-slate-500/20 rounded-lg flex items-center justify-center group-hover/sub:scale-110 transition-transform duration-300">
                                                <item.icon className="w-4 h-4 text-slate-500 group-hover/sub:text-slate-700 transition-colors duration-300" />
                                            </div>
                                            <span className="text-slate-600 group-hover/sub:text-slate-800 font-medium text-sm transition-colors duration-300">{item.label}</span>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </li>

                    <li className="group">
                        <div className="flex items-center gap-4 px-5 py-4 rounded-2xl hover:bg-white/60 hover:shadow-lg hover:shadow-blue-500/10 cursor-pointer transition-all duration-500 border border-transparent hover:border-white/30 backdrop-blur-sm">
                            <div className="w-10 h-10 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                                <HiCog className="w-5 h-5 text-slate-600 group-hover:text-blue-600 transition-colors duration-300" />
                            </div>
                            <span className="text-slate-700 font-semibold group-hover:text-slate-900 transition-colors duration-300">Settings</span>
                        </div>
                    </li>

                    <li className="group">
                        <div className="flex items-center gap-4 px-5 py-4 rounded-2xl hover:bg-white/60 hover:shadow-lg hover:shadow-blue-500/10 cursor-pointer transition-all duration-500 border border-transparent hover:border-white/30 backdrop-blur-sm">
                            <div className="w-10 h-10 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                                <HiArrowRightOnRectangle className="w-5 h-5 text-slate-600 group-hover:text-blue-600 transition-colors duration-300" />
                            </div>
                            <span className="text-slate-700 font-semibold group-hover:text-slate-900 transition-colors duration-300">Logout</span>
                        </div>
                    </li>
                </ul>
            </div>

            {/* Bottom Decoration */}
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-indigo-500"></div>
        </div>
    );
}

export default Sidebar;