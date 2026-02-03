import React from 'react';
import { Link } from 'react-router-dom';
import { Printer, Upload, CreditCard } from 'lucide-react';

export default function Home() {
    return (
        <div className="text-center py-12 max-w-4xl mx-auto">
            <h1 className="text-5xl font-bold mb-6 bg-gradient-to-r from-primary to-blue-400 bg-clip-text text-transparent">
                Print Your Documents Instantly
            </h1>
            <p className="text-xl text-slate-600 mb-10">
                Upload securely, customize settings, pay online, and collect your printout.
            </p>

            <div className="grid md:grid-cols-3 gap-8 mb-12">
                <StepIcon icon={<Upload size={40} />} title="1. Upload" desc="PDF, Docs, or Images" />
                <StepIcon icon={<CreditCard size={40} />} title="2. Pay" desc="Secure Online Payment" />
                <StepIcon icon={<Printer size={40} />} title="3. Properties" desc="Sent to Printer Automatically" />
            </div>

            <Link
                to="/upload"
                className="inline-block bg-primary hover:bg-blue-700 text-white font-bold py-4 px-8 rounded-full shadow-lg transform transition hover:scale-105"
            >
                Start Printing
            </Link>
        </div>
    );
}

const StepIcon = ({ icon, title, desc }) => (
    <div className="p-6 bg-white rounded-xl shadow-md border flex flex-col items-center">
        <div className="text-primary mb-4 p-3 bg-blue-50 rounded-full">{icon}</div>
        <h3 className="text-xl font-semibold mb-2">{title}</h3>
        <p className="text-slate-500">{desc}</p>
    </div>
);
