import React from 'react';
import './Loader.css';

const Loader = () => {
    return (
        <div className="loader-overlay">
            <div className="loader-container">
                {/* Recreating the red emblem shape with CSS or a placeholder since we can't extract the image */}
                <svg width="120" height="120" viewBox="0 0 100 100" className="loader-logo">
                    <path 
                        d="M50 10 L90 30 L90 70 L50 90 L10 70 L10 30 Z" 
                        fill="none" 
                        stroke="#8D0A0A" 
                        strokeWidth="2"
                    />
                    <path 
                        d="M50 20 L80 35 L80 65 L50 80 L20 65 L20 35 Z" 
                        fill="#8D0A0A" 
                        opacity="0.2"
                    />
                    <path 
                        d="M40 40 L60 40 L60 60 L40 60 Z" 
                        fill="#8D0A0A"
                    />
                </svg>
                <div className="loader-text">Loading...</div>
            </div>
        </div>
    );
};

export default Loader;
