import React,{ useState,useEffect} from 'react';

const Super_admin = () => {
    const [pendingAdmins,setPendingAdmins]=useState([]);
    const [error,setError]=useState(null);
    const [loading,setLoading]=useState(true);

    useEffect(()=>{
        const fetchPendingAdmins=async ()=>{
            try{
                const API_BASE=import.meta.env.VITE_API_URL;
                const response=await fetch(`${API_BASE}/api/superadmin/admins/pending`,{headers:{'Authorization': `Bearer ${localStorage.getItem('token')}`}});
                if(!response.ok){
                    throw new Error(`HTTP error! status:${response.status}`);
                }
                const data=await response.json();
                setPendingAdmins(data);
            } catch (error) {
                console.error('Error fetching pending admins:',error);
                setError('Failed to fetch pending admins. Please try again later.');
            } finally {
                setLoading(false);
            }
        };

        fetchPendingAdmins();
    }, []);

    const handleAction=async (adminId,action)=>{
        try {
            const API_BASE=import.meta.env.VITE_API_URL;
            const response=await fetch(`${API_BASE}/api/superadmin/admins/${action}/${adminId}`,{method:'POST',headers: {'Content-Type':'application/json','Authorization':`Bearer ${localStorage.getItem('token')}`},});

            if(!response.ok) {
                throw new Error(`HTTP error! status:${response.status}`);
            }

            setPendingAdmins(pendingAdmins.filter(admin=>admin._id !== adminId));
        }catch(error){
            console.error(`Error ${action}ing admin:`,error);
            setError(`Failed to ${action} admin. Please try again.`);
        }
    };

    if (loading){
        return <div className="container mx-auto px-4 py-8">Loading...</div>;
    }

    if (error){
        return <div className="container mx-auto px-4 py-8 text-red-500">{error}</div>;
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold mb-4">Super Admin Dashboard</h1>
            <h2 className="text-2xl font-semibold mb-3">Pending Admin Approvals</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {pendingAdmins.length > 0 ? (
                    pendingAdmins.map(admin =>(
                        <div key={admin._id} className="bg-white shadow-md rounded-lg p-4">
                            <p className="text-lg font-semibold">{admin.name}</p>
                            <p className="text-gray-600">{admin.email}</p>
                            <div className="mt-4 flex justify-end">
                                <button onClick={()=> handleAction(admin._id,'approve')} className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded mr-2">Approve</button>
                                <button onClick={()=> handleAction(admin._id,'reject')} className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded">Reject</button>
                            </div>
                        </div>
                    ))
                ):(
                    <p>No pending admin approvals.</p>
                )}
            </div>
        </div>
    );
};

export default Super_admin;
