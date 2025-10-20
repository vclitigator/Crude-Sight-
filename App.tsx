
import React, { useState, useEffect, useCallback, useRef } from 'react';
import Header from './components/Header';
import OilRigMap from './components/OilRigMap';
import PriceChart from './components/PriceChart';
import { ChartData, OpecData, CrudePriceData, SentimentData, WeatherData, RiskState } from './types';
import { OIL_RIGS, TOMORROW_IO_API_KEY, API_URL, LOCATION, INITIAL_USD_CRUDE_PRICE, INITIAL_USD_INR_RATE, CHART_MAX_DATA_POINTS, INITIAL_OPEC_TARGET } from './constants';

const App: React.FC = () => {
    const [crudePrice, setCrudePrice] = useState<CrudePriceData>({ priceInr: 0, changePercent: 0, usdInrRate: INITIAL_USD_INR_RATE, lastUpdated: '' });
    const [opecData, setOpecData] = useState<OpecData>({ target: INITIAL_OPEC_TARGET, actual: INITIAL_OPEC_TARGET, decision: 'HOLD' });
    const [sentiment, setSentiment] = useState<SentimentData>({ level: 'NEUTRAL', className: 'bg-gray-400 text-primary', iconPath: 'M12 6.253v13M3 13h18' });
    const [riskScore, setRiskScore] = useState<number>(0);
    const [riskState, setRiskState] = useState<RiskState>({ level: 'Calculating...', className: 'bg-gray-200' });
    const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
    const [error, setError] = useState<string>('');
    const [chartData, setChartData] = useState<ChartData>({
        labels: [],
        datasets: [{
            label: 'MCX Crude Price (INR/Simulated)',
            data: [],
            borderColor: '#0F172A',
            backgroundColor: 'rgba(15, 23, 42, 0.1)',
            tension: 0.1,
            pointRadius: 3,
            pointBackgroundColor: '#FACC15',
            fill: true,
        }]
    });
    
    // Refs to hold mutable data that doesn't trigger re-renders
    const lastPriceUsdRef = useRef(INITIAL_USD_CRUDE_PRICE);
    const cumulativePriceChangeRef = useRef(0);
    const currentUsdInrRateRef = useRef(INITIAL_USD_INR_RATE);

    const calculateRiskScore = (windSpeedKph: number, precipitationMm: number): number => {
        const windWeight = 0.7;
        const precipWeight = 0.3;
        const normalizedWind = Math.min(1, windSpeedKph / 80);
        const normalizedPrecip = Math.min(1, precipitationMm / 10);
        let score = (normalizedWind * windWeight + normalizedPrecip * precipWeight) * 100;
        return Math.round(score);
    };

    const getRiskLevel = (score: number): RiskState => {
        if (score > 60) return { level: 'HIGH ALERT', className: 'bg-danger text-white risk-score-high' };
        if (score > 30) return { level: 'ELEVATED', className: 'bg-warning text-slate-800' };
        return { level: 'LOW', className: 'bg-success text-white' };
    };

    const fetchWeatherData = useCallback(async () => {
        const fields = ["temperature", "windSpeed", "precipitationIntensity", "visibility"];
        const url = `${API_URL}?location=${LOCATION.join(',')}&fields=${fields.join(',')}&units=metric&timesteps=current&apikey=${TOMORROW_IO_API_KEY}`;

        try {
            const response = await fetch(url);
            const data = await response.json();

            if (!response.ok || !data.data || !data.data.timelines) {
                throw new Error(data.message || `API Error: ${data.code || 'Unknown'}`);
            }

            const current = data.data.timelines[0].intervals[0].values;
            const newWeatherData: WeatherData = {
                temperature: current.temperature || 0,
                windSpeed: current.windSpeed || 0,
                precipitationIntensity: current.precipitationIntensity || 0,
                visibility: current.visibility || 0,
            };

            setWeatherData(newWeatherData);
            const score = calculateRiskScore(newWeatherData.windSpeed, newWeatherData.precipitationIntensity);
            setRiskScore(score);
            setRiskState(getRiskLevel(score));
            setError('');
        } catch (err: any) {
            console.error("Failed to fetch weather data:", err);
            setError(`Failed to load weather data for the Gulf of Mexico. ${err.message}`);
        }
    }, []);

    const updateDashboardState = useCallback(() => {
        // --- 1. Simulate Price ---
        const volatility = 0.5;
        const tick = (Math.random() - 0.5) * 2 * volatility * Math.random() * 0.1;
        lastPriceUsdRef.current += tick;

        const fxVolatility = 0.05;
        const fxTick = (Math.random() - 0.5) * 2 * fxVolatility * Math.random() * 0.1;
        currentUsdInrRateRef.current += fxTick;

        const newPriceInr = lastPriceUsdRef.current * currentUsdInrRateRef.current;
        const openPriceInr = INITIAL_USD_CRUDE_PRICE * INITIAL_USD_INR_RATE;
        cumulativePriceChangeRef.current = newPriceInr - openPriceInr;

        const changePercent = (cumulativePriceChangeRef.current / openPriceInr) * 100;

        setCrudePrice({
            priceInr: newPriceInr,
            changePercent: changePercent,
            usdInrRate: currentUsdInrRateRef.current,
            lastUpdated: new Date().toLocaleTimeString(),
        });

        // --- 2. Update Chart ---
        setChartData(prevChartData => {
            const newLabels = [...prevChartData.labels, new Date().toLocaleTimeString('en-US')];
            const newData = [...prevChartData.datasets[0].data, newPriceInr];
            if (newLabels.length > CHART_MAX_DATA_POINTS) {
                newLabels.shift();
                newData.shift();
            }
            return {
                ...prevChartData,
                labels: newLabels,
                datasets: [{ ...prevChartData.datasets[0], data: newData }]
            };
        });

        // --- 3. Simulate OPEC ---
        let newDecision = opecData.decision;
        let newTarget = opecData.target;
        if (Math.random() < 0.05) { // 5% chance of decision change
            const decisions = ["CUT (0.5 MBPD)", "INCREASE (0.5 MBPD)", "HOLD"];
            newDecision = decisions[Math.floor(Math.random() * decisions.length)];
            if (newDecision.includes("CUT")) newTarget = Math.max(40.0, opecData.target - 0.5);
            else if (newDecision.includes("INCREASE")) newTarget = opecData.target + 0.5;
        }
        const actualChange = (Math.random() * 0.1 - 0.05);
        const newActual = Math.max(40.0, opecData.actual + actualChange);
        
        const newOpecData = { target: newTarget, actual: newActual, decision: newDecision };
        setOpecData(newOpecData);
        
        // --- 4. Determine Sentiment ---
        let opecFactor = 0;
        if (newDecision.includes("CUT")) opecFactor = 0.008;
        if (newDecision.includes("INCREASE")) opecFactor = -0.008;

        const combinedScore = cumulativePriceChangeRef.current / openPriceInr + opecFactor;

        let newSentiment: SentimentData = { level: 'NEUTRAL', className: 'bg-warning text-primary', iconPath: 'M12 6.253v13M3 13h18' };
        if (combinedScore > 0.01) {
            newSentiment = { level: 'BULLISH', className: 'bg-success text-white', iconPath: 'M5 10l7-7m0 0l7 7m-7-7v18' };
        } else if (combinedScore < -0.01) {
            newSentiment = { level: 'BEARISH', className: 'bg-danger text-white', iconPath: 'M19 14l-7 7m0 0l-7-7m7 7V3' };
        }
        setSentiment(newSentiment);

    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [opecData.actual, opecData.decision, opecData.target]);

    useEffect(() => {
        fetchWeatherData();
        updateDashboardState(); // Initial call
        
        const priceInterval = setInterval(updateDashboardState, 5000);
        const weatherInterval = setInterval(fetchWeatherData, 900000); // 15 minutes

        return () => {
            clearInterval(priceInterval);
            clearInterval(weatherInterval);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <div className="p-4 sm:p-8">
            <Header />
            <main className="max-w-7xl mx-auto">
                {/* Key Metrics Section */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <div className="card bg-white p-6 rounded-xl border border-gray-200">
                        <p className="text-sm font-medium text-gray-500 mb-2">MCX Crude Price (INR/Simulated)</p>
                        <div className="flex items-end">
                            <span className="text-4xl font-extrabold text-primary">₹{crudePrice.priceInr.toFixed(2)}</span>
                            <span className={`ml-3 text-lg font-semibold ${crudePrice.changePercent >= 0 ? 'text-success' : 'text-danger'}`}>
                                {crudePrice.changePercent >= 0 ? '+' : ''}{crudePrice.changePercent.toFixed(2)}%
                            </span>
                        </div>
                        <p className="text-xs text-gray-400 mt-2">
                            USD/INR Rate: <span>{crudePrice.usdInrRate.toFixed(4)}</span> | Last Updated: <span>{crudePrice.lastUpdated}</span>
                        </p>
                    </div>
                    <div className={`card p-6 rounded-xl text-center flex flex-col justify-center items-center h-full min-h-[140px] transition-colors duration-500 ${riskState.className}`}>
                        <p className="text-lg font-medium mb-1">Operational Risk Score</p>
                        <span className="text-5xl font-extrabold">{riskScore}</span>
                        <span className="text-xl font-semibold uppercase mt-1">{riskState.level}</span>
                    </div>
                    <div className="card bg-white p-6 rounded-xl border border-gray-200">
                        <p className="text-sm font-medium text-gray-500 mb-2">OPEC Production (Simulated MBPD)</p>
                        <p className="text-2xl font-bold text-primary">Target: <span className="text-secondary">{opecData.target.toFixed(2)}</span></p>
                        <p className="text-2xl font-bold text-primary">Actual: <span>{opecData.actual.toFixed(2)}</span></p>
                        <p className="text-xs text-gray-400 mt-2">Last Decision: <span className="font-semibold">{opecData.decision}</span></p>
                    </div>
                     <div className={`card p-6 rounded-xl text-center flex flex-col justify-center items-center h-full transition-colors duration-500 ${sentiment.className}`}>
                        <div id="sentiment-icon">
                            <svg className="w-10 h-10 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={sentiment.iconPath}></path>
                            </svg>
                        </div>
                        <p className="text-lg font-medium mb-1">Market Sentiment</p>
                        <span className="text-4xl font-extrabold">{sentiment.level}</span>
                    </div>
                </div>

                {/* Conditions and Location */}
                <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
                    <div className="card bg-white p-6 rounded-xl border border-gray-200 col-span-2">
                        <p className="text-sm font-medium text-gray-500 mb-2">Logistics Monitoring Zone</p>
                        <p className="text-2xl font-bold text-primary">Gulf of Mexico</p>
                        <p className="text-sm text-gray-500 mt-2">Lat/Lon: {LOCATION[0]}, {LOCATION[1]}</p>
                        <p className="text-xs text-gray-400">Critical Shipping Route & Local Conditions</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4 col-span-3">
                        {weatherData ? (
                            <>
                                <div className="card bg-white p-4 rounded-xl border border-gray-200"><p className="text-xs font-medium text-gray-500 mb-1">Temp</p><p className="text-xl font-extrabold text-primary">{weatherData.temperature.toFixed(1)} °C</p></div>
                                <div className="card bg-white p-4 rounded-xl border border-gray-200"><p className="text-xs font-medium text-gray-500 mb-1">Wind</p><p className={`text-xl font-extrabold ${weatherData.windSpeed > 40 ? 'text-danger' : 'text-primary'}`}>{weatherData.windSpeed.toFixed(1)} kph</p></div>
                                <div className="card bg-white p-4 rounded-xl border border-gray-200"><p className="text-xs font-medium text-gray-500 mb-1">Precip</p><p className={`text-xl font-extrabold ${weatherData.precipitationIntensity > 1 ? 'text-warning' : 'text-primary'}`}>{weatherData.precipitationIntensity.toFixed(2)} mm/h</p></div>
                                <div className="card bg-white p-4 rounded-xl border border-gray-200"><p className="text-xs font-medium text-gray-500 mb-1">Visib</p><p className={`text-xl font-extrabold ${weatherData.visibility < 5000 ? 'text-danger' : 'text-primary'}`}>{ (weatherData.visibility / 1000).toFixed(1)} km</p></div>
                            </>
                        ) : (
                             Array.from({ length: 4 }).map((_, index) => (
                                <div key={index} className="card bg-white p-4 rounded-xl text-center"><p className="text-sm text-gray-500">Loading...</p></div>
                             ))
                        )}
                    </div>
                </div>

                {/* Oil Rig Map */}
                <h2 className="text-2xl font-semibold text-primary mb-4 border-b border-gray-300 pb-2 mt-10">Global Oil Rig Activity (Real GOM Data)</h2>
                <div className="bg-white p-2 rounded-xl shadow-xl card mb-8">
                    <OilRigMap rigs={OIL_RIGS} monitoringZone={LOCATION} />
                </div>
                
                {/* Live Price Chart */}
                <h2 className="text-2xl font-semibold text-primary mb-4 border-b border-gray-300 pb-2">Live MCX Crude Price Trend (INR/Simulated)</h2>
                <div className="bg-white p-6 rounded-xl shadow-xl card mb-8">
                    <PriceChart chartData={chartData} />
                </div>

                {/* Error Message */}
                {error && (
                    <div className="mt-8 p-4 bg-danger text-white rounded-lg">
                        <p className="font-bold">Error:</p>
                        <p>{error}</p>
                        <p className="text-xs mt-2">Please check the API key, coordinates, or network connection.</p>
                    </div>
                )}
            </main>
        </div>
    );
};

export default App;
