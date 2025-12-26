import React from 'react';
import { X } from 'lucide-react';

const BillingModal = ({ isOpen, onClose, title, children, size = 'md' }) => {
    if (!isOpen) return null;

    const sizeClasses = {
        sm: 'max-w-md',
        md: 'max-w-2xl',
        lg: 'max-w-4xl',
        xl: 'max-w-6xl',
    };

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto">
            {/* Backdrop with Glassmorphism */}
            <div
                className="fixed inset-0 bg-black/40 backdrop-blur-md transition-opacity duration-300"
                onClick={onClose}
            ></div>


            {/* Modal */}
            <div className="flex min-h-full items-center justify-center p-4">
                <div
                    className={`relative bg-[var(--card-bg)] rounded-2xl shadow-2xl w-full ${sizeClasses[size]} transform transition-all animate-scale-in border border-[var(--border-color)]`}
                >
                    {/* Header */}
                    <div className="flex items-center justify-between p-6 border-b border-[var(--border-color)]">
                        <h3 className="text-xl font-bold text-[var(--text-color)]">{title}</h3>
                        <button
                            onClick={onClose}
                            className="bg-[var(--bg-color)] text-[var(--text-color)] opacity-40 hover:opacity-100 hover:bg-[var(--border-color)] p-2 rounded-xl transition-all duration-200"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    {/* Content */}
                    <div className="p-6">{children}</div>
                </div>
            </div>
        </div>
    );
};


export default BillingModal;
