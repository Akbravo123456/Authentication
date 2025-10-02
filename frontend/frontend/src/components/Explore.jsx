import React from 'react';
import { Link } from 'react-router-dom';

const Explore = () => {
    return (
        <div className="flex flex-col items-center justify-center h-screen">
            <h1 className="text-4xl font-bold mb-8">Explore</h1>
            <div className="flex">
                <Link to="/admin-auth">
                    <button className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded mr-4">
                        Admin
                    </button>
                </Link>
                <Link to="/user-auth">
                    <button className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded">
                        User
                    </button>
                </Link>
            </div>
        </div>
    );
};

export default Explore;
