import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FileText, ArrowRight } from 'lucide-react';

export default function Settings() {
    const { state } = useLocation();
    const navigate = useNavigate();
    const fileData = state?.fileData;

    const [settings, setSettings] = useState({
        copies: 1,
        color: 'bw', // bw, color
        size: 'A4'   // A4, A3
    });
    const [cost, setCost] = useState({ total: 0, perPage: 0 });

    useEffect(() => {
        if (!fileData) {
            navigate('/upload');
            return;
        }
        calculateCost();
    }, [settings, fileData]);

    const calculateCost = async () => {
        try {
            const res = await axios.post('http://localhost:5000/api/calculate', {
                pages: fileData.pages,
                ...settings
            });
            setCost({ total: res.data.totalCost, perPage: res.data.perPage });
        } catch (err) {
            console.error(err);
        }
    };

    if (!fileData) return null;

    return (
        <div className="max-w-2xl mx-auto bg-white p-8 rounded-xl shadow-lg mt-8">
            <h2 className="text-2xl font-bold mb-6">Print Settings</h2>

            <div className="flex items-center p-4 bg-slate-50 rounded-lg mb-8">
                <FileText size={32} className="text-primary mr-4" />
                <div>
                    <p className="font-semibold text-lg">{fileData.originalName}</p>
                    <p className="text-sm text-slate-500">{fileData.pages} Pages • {(fileData.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6 mb-8">
                <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Color Mode</label>
                    <div className="flex gap-4">
                        <Option
                            label="Black & White"
                            selected={settings.color === 'bw'}
                            onClick={() => setSettings({ ...settings, color: 'bw' })}
                        />
                        <Option
                            label="Color"
                            selected={settings.color === 'color'}
                            onClick={() => setSettings({ ...settings, color: 'color' })}
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Paper Size</label>
                    <div className="flex gap-4">
                        <Option
                            label="A4"
                            selected={settings.size === 'A4'}
                            onClick={() => setSettings({ ...settings, size: 'A4' })}
                        />
                        <Option
                            label="A3"
                            selected={settings.size === 'A3'}
                            onClick={() => setSettings({ ...settings, size: 'A3' })}
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Copies</label>
                    <input
                        type="number"
                        min="1"
                        value={settings.copies}
                        onChange={(e) => setSettings({ ...settings, copies: parseInt(e.target.value) || 1 })}
                        className="w-full border rounded-lg p-2"
                    />
                </div>
            </div>

            <div className="border-t pt-6 flex flex-col md:flex-row justify-between items-center">
                <div className="mb-4 md:mb-0">
                    <p className="text-sm text-slate-500">Estimated Cost</p>
                    <p className="text-3xl font-bold text-primary">₹{cost.total.toFixed(2)}</p>
                    <p className="text-xs text-slate-400">@ ₹{cost.perPage}/page</p>
                </div>

                <button
                    onClick={() => navigate('/payment', { state: { fileData, settings, cost } })}
                    className="bg-primary hover:bg-blue-600 text-white font-bold py-3 px-8 rounded-lg flex items-center"
                >
                    Proceed to Pay <ArrowRight size={20} className="ml-2" />
                </button>
            </div>
        </div>
    );
}

const Option = ({ label, selected, onClick }) => (
    <button
        onClick={onClick}
        className={`flex-1 py-2 px-4 rounded-lg border-2 transition ${selected ? 'border-primary bg-blue-50 text-primary font-bold' : 'border-slate-200 hover:border-slate-300'
            }`}
    >
        {label}
    </button>
);
