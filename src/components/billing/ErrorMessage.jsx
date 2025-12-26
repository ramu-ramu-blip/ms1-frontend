import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

const ErrorMessage = ({ message, onRetry }) => {
    return (
        <div className="flex flex-col items-center justify-center min-h-[50vh] text-center px-4">
            <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-full mb-4">
                <AlertCircle className="text-red-500 h-10 w-10" />
            </div>
            <h3 className="text-lg font-semibold text-[var(--text-color)] mb-2">Oops! Something went wrong</h3>
            <p className="text-[var(--text-color)] opacity-60 mb-6 max-w-sm">{message || 'We encountered an error while loading the data. Please try again.'}</p>
            {onRetry && (
                <button
                    onClick={onRetry}
                    className="flex items-center space-x-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                >
                    <RefreshCw size={18} />
                    <span>Try Again</span>
                </button>
            )}
        </div>
    );
};

export default ErrorMessage;
