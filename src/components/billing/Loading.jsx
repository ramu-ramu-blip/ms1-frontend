import React from 'react';

const Loading = ({ message = 'Loading...' }) => {
    return (
        <div className="flex flex-col items-center justify-center min-h-[50vh]">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mb-4"></div>
            <p className="text-[var(--text-color)] opacity-60 font-medium animate-pulse">{message}</p>
        </div>
    );
};

export default Loading;
