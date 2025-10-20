
import React from 'react';

const Header: React.FC = () => {
    return (
        <header className="mb-8 text-center">
            <h1 className="text-4xl font-bold text-primary flex items-center justify-center">
                <svg className="w-8 h-8 mr-3 text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
                </svg>
                CrudeSight Operational Risk Dashboard
            </h1>
            <p className="text-sm text-gray-500 mt-1">Real-Time Logistics, Market, and Weather Risk Analysis</p>
        </header>
    );
};

export default Header;
