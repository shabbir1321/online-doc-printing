import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, XCircle, RefreshCw } from 'lucide-react';

export default function Admin() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const token = localStorage.getItem('adminToken');
        if (!token) {
            navigate('/login');
            return;
        }
        fetchOrders();
        const interval = setInterval(fetchOrders, 5000); // Poll every 5s
        return () => clearInterval(interval);
    }, []);

    const fetchOrders = () => {
        axios.get('http://localhost:5000/api/orders')
            .then(res => setOrders(res.data))
            .catch(err => console.error(err));
    };

    const handleApprove = async (orderId) => {
        if (!window.confirm('Confirm payment received and print?')) return;

        setLoading(true);
        try {
            await axios.post('http://localhost:5000/api/admin/approve', { orderId });
            fetchOrders();
            alert('Approved & Print Started');
        } catch (e) {
            alert('Error processing order');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Admin Dashboard</h2>
                <div className="flex items-center space-x-2">
                    <button onClick={fetchOrders} className="text-primary hover:bg-slate-50 p-2 rounded-full" title="Refresh">
                        <RefreshCw size={20} />
                    </button>
                    <button
                        onClick={() => {
                            localStorage.removeItem('adminToken');
                            navigate('/');
                        }}
                        className="bg-red-100 hover:bg-red-200 text-red-700 px-4 py-2 rounded-lg text-sm font-bold"
                    >
                        Log Out
                    </button>
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-slate-100 uppercase text-sm text-slate-600">
                        <tr>
                            <th className="p-4">Order ID</th>
                            <th className="p-4">File</th>
                            <th className="p-4">Details</th>
                            <th className="p-4">Amount</th>
                            <th className="p-4">Status</th>
                            <th className="p-4">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y">
                        {orders.map(order => (
                            <tr key={order.id} className="hover:bg-slate-50">
                                <td className="p-4 font-mono">#{order.id}</td>
                                <td className="p-4 max-w-xs truncate" title={order.file_name}>{order.file_name}</td>
                                <td className="p-4 text-sm">
                                    <span className="block">{order.color_mode.toUpperCase()}</span>
                                    <span className="block text-slate-500">{order.paper_size} • {order.copies} copies</span>
                                </td>
                                <td className="p-4 font-bold">₹{order.total_cost}</td>
                                <td className="p-4">
                                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${order.status === 'PRINTED' ? 'bg-green-100 text-green-700' :
                                        order.status === 'PENDING_APPROVAL' ? 'bg-blue-100 text-blue-700 animate-pulse' :
                                            'bg-yellow-100 text-yellow-700'
                                        }`}>
                                        {order.status}
                                    </span>
                                </td>
                                <td className="p-4">
                                    {order.status === 'PENDING_APPROVAL' && (
                                        <button
                                            onClick={() => handleApprove(order.id)}
                                            disabled={loading}
                                            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center shadow-sm"
                                        >
                                            <CheckCircle size={16} className="mr-2" /> Approve
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {orders.length === 0 && <p className="p-8 text-center text-slate-500">No orders found.</p>}
            </div>
        </div>
    );
}
