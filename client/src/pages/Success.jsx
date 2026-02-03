import React, { useEffect, useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import axios from 'axios';
import { CheckCircle, Clock, Loader } from 'lucide-react';

export default function Success() {
    const { state } = useLocation();
    const [status, setStatus] = useState('PENDING_APPROVAL');

    useEffect(() => {
        if (!state?.orderId) return;

        const interval = setInterval(() => {
            axios.get(`http://localhost:5000/api/order/${state.orderId}`)
                .then(res => setStatus(res.data.status))
                .catch(console.error);
        }, 3000);

        return () => clearInterval(interval);
    }, [state]);

    const isPrinted = status === 'PRINTED';

    return (
        <div className="max-w-md mx-auto text-center mt-20">
            <div className="bg-white p-10 rounded-2xl shadow-xl transition-all">
                {isPrinted ? (
                    <CheckCircle size={80} className="text-green-500 mx-auto mb-6 animate-bounce" />
                ) : (
                    <Clock size={80} className="text-yellow-500 mx-auto mb-6 animate-pulse" />
                )}

                <h1 className="text-3xl font-bold mb-4">
                    {isPrinted ? 'Printing Started!' : 'Payment Sent'}
                </h1>

                <p className="text-slate-500 mb-2">Order ID: #{state?.orderId}</p>

                <div className={`p-4 rounded-lg mb-8 ${isPrinted ? 'bg-green-50 text-green-800' : 'bg-yellow-50 text-yellow-800'}`}>
                    {isPrinted ? (
                        <p className="font-bold">Please collect your document from the printer.</p>
                    ) : (
                        <div className="flex flex-col items-center">
                            <p className="font-bold mb-2">Waiting for Admin Approval...</p>
                            <p className="text-sm">Please show your payment screen to the shop owner.</p>
                            <Loader className="animate-spin mt-2" size={20} />
                        </div>
                    )}
                </div>

                <Link to="/" className="text-primary font-bold hover:underline">
                    Return Home
                </Link>
            </div>
        </div>
    );
}
