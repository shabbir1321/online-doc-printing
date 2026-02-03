import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Receipt, CheckCircle, Loader, QrCode } from 'lucide-react';

export default function Payment() {
    const { state } = useLocation();
    const navigate = useNavigate();
    const { fileData, settings, cost } = state || {};
    const [processing, setProcessing] = useState(false);

    if (!state) return <div>Invalid Session</div>;

    const handlePayment = async () => {
        setProcessing(true);
        // Simulate minor delay
        await new Promise(r => setTimeout(r, 1000));

        try {
            // 1. Create Order (Directly)
            const res = await axios.post('http://localhost:5000/api/order', {
                filePath: fileData.path,
                originalName: fileData.originalName,
                pages: fileData.pages,
                ...settings,
                totalCost: cost.total
            });

            if (res.data.success) {
                navigate('/success', { state: { orderId: res.data.orderId } });
            }
        } catch (err) {
            console.error(err);
            alert('Order failed. Please try again.');
            setProcessing(false);
        }
    };

    return (
        <div className="max-w-xl mx-auto bg-white p-8 rounded-xl shadow-lg mt-10">
            <h2 className="text-2xl font-bold mb-6 flex items-center"><Receipt className="mr-3" /> Order Summary</h2>

            <div className="space-y-4 mb-8">
                <div className="flex justify-between border-b pb-2">
                    <span className="text-slate-600">File Name</span>
                    <span className="font-medium truncate max-w-[200px]">{fileData.originalName}</span>
                </div>
                <div className="flex justify-between border-b pb-2">
                    <span className="text-slate-600">Total Pages</span>
                    <span className="font-medium">{fileData.pages} x {settings.copies} copies</span>
                </div>
                <div className="flex justify-between py-2">
                    <span className="text-xl font-bold">Total Amount</span>
                    <span className="text-xl font-bold text-primary">₹{cost.total.toFixed(2)}</span>
                </div>
            </div>

            <div className="bg-slate-50 p-6 rounded-xl border border-dashed border-slate-300 mb-8 flex flex-col items-center">
                <p className="font-bold text-slate-700 mb-4">Scan to Pay via UPI</p>
                {/* User's QR Code */}
                <img
                    src="/qr.png"
                    alt="Payment QR Code"
                    className="w-48 h-48 object-contain bg-white p-2 rounded shadow-sm mb-4"
                />
                <p className="text-sm text-slate-500">Scan this QR code with any UPI App (GPay, PhonePe, Paytm)</p>
            </div>

            <button
                onClick={handlePayment}
                disabled={processing}
                className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-4 rounded-lg shadow-lg flex justify-center items-center text-lg transition transform active:scale-95"
            >
                {processing ? (
                    <>
                        <Loader className="animate-spin mr-2" /> Processing Order...
                    </>
                ) : (
                    `I Have Made the Payment`
                )}
            </button>

            <p className="text-center text-xs text-slate-400 mt-4">
                Clicking above confirms you have transferred ₹{cost.total.toFixed(2)}
            </p>
        </div>
    );
}
