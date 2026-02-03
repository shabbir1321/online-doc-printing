import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Upload as UploadIcon, FileText, Loader } from 'lucide-react';

export default function Upload() {
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
        setError('');
    };

    const handleUpload = async () => {
        if (!file) return setError('Please select a file first.');

        setLoading(true);
        const formData = new FormData();
        formData.append('file', file);

        try {
            // Assuming server runs on 5000 and we proxy or use full URL. 
            // For now using full URL (CORS enabled on server).
            const res = await axios.post('http://localhost:5000/api/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            navigate('/settings', { state: { fileData: res.data } });
        } catch (err) {
            console.error(err);
            setError('Upload failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-xl mx-auto bg-white p-8 rounded-xl shadow-lg mt-10">
            <h2 className="text-2xl font-bold mb-6 text-center">Upload Document</h2>

            <div className="border-2 border-dashed border-slate-300 rounded-lg p-10 text-center hover:bg-slate-50 transition cursor-pointer relative">
                <input
                    type="file"
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                />
                <div className="flex flex-col items-center">
                    {file ? (
                        <FileText size={48} className="text-primary mb-2" />
                    ) : (
                        <UploadIcon size={48} className="text-slate-400 mb-2" />
                    )}
                    <p className="text-lg font-medium text-slate-700">
                        {file ? file.name : 'Click to Upload or Drag & Drop'}
                    </p>
                    <p className="text-sm text-slate-400 mt-2">PDF, DOCX, Images</p>
                </div>
            </div>

            {error && <p className="text-red-500 text-center mt-4">{error}</p>}

            <button
                onClick={handleUpload}
                disabled={loading || !file}
                className={`w-full mt-8 py-3 rounded-lg text-white font-bold transition flex justify-center items-center ${loading || !file ? 'bg-slate-400 cursor-not-allowed' : 'bg-primary hover:bg-blue-600'
                    }`}
            >
                {loading ? <Loader className="animate-spin mr-2" /> : 'Continue to Print Settings'}
            </button>
        </div>
    );
}
