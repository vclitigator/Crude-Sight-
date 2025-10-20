
import React, { useEffect, useRef } from 'react';
import { ChartData } from '../types';

// Assuming Chart.js is loaded from CDN, declare its global variable
declare var Chart: any;

interface PriceChartProps {
    chartData: ChartData;
}

const PriceChart: React.FC<PriceChartProps> = ({ chartData }) => {
    const chartContainerRef = useRef<HTMLCanvasElement>(null);
    const chartInstanceRef = useRef<any>(null);

    useEffect(() => {
        if (!chartContainerRef.current) return;

        if (!chartInstanceRef.current) {
            const ctx = chartContainerRef.current.getContext('2d');
            chartInstanceRef.current = new Chart(ctx, {
                type: 'line',
                data: chartData,
                options: {
                    responsive: true,
                    maintainAspectRatio: true,
                    scales: {
                        x: { display: false },
                        y: {
                            title: { display: true, text: 'Price (₹)' },
                            ticks: {
                                callback: function(value: number) {
                                    return `₹${value.toFixed(0)}`;
                                }
                            }
                        }
                    },
                    plugins: {
                        legend: { display: false },
                        tooltip: {
                            mode: 'index',
                            intersect: false,
                            callbacks: {
                                label: function(context: any) {
                                    let label = context.dataset.label || '';
                                    if (label) label += ': ';
                                    if (context.parsed.y !== null) {
                                        label += `₹${context.parsed.y.toFixed(2)}`;
                                    }
                                    return label;
                                }
                            }
                        }
                    }
                }
            });
        } else {
            chartInstanceRef.current.data = chartData;
            chartInstanceRef.current.update();
        }
        
    }, [chartData]);
    
    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (chartInstanceRef.current) {
                chartInstanceRef.current.destroy();
                chartInstanceRef.current = null;
            }
        };
    }, []);

    return <canvas ref={chartContainerRef}></canvas>;
};

export default PriceChart;
