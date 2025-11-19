import React from 'react';
import PriceForm from './PriceForm';

const Dashboard = ({ user, onLogout }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header with Logout Button */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-800">Welcome, {user.name}!</h1>
              <p className="text-gray-600 mt-2">Submit forex prices for different cities</p>
            </div>
            <button
              onClick={onLogout}
              className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition-colors font-semibold"
            >
              Logout
            </button>
          </div>
        </div>
        
        <PriceForm />
      </div>
    </div>
  );
};

export default Dashboard;