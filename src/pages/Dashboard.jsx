import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Cloud, LogOut, User } from 'lucide-react';
import { logoutUser, getCurrentUser } from '../services/authService';
import { getStorageQuota } from '../services/storageService';
import FileUpload from '../components/FileUpload';
import FileList from '../components/FileList';

export default function Dashboard() {
  const navigate = useNavigate();
  const [currentFolder, setCurrentFolder] = useState('root');
  const [storageQuota, setStorageQuota] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const user = getCurrentUser();

  React.useEffect(() => {
    if (!user) {
      navigate('/');
    }
    loadStorageQuota();
  }, [user, navigate, refreshTrigger]);

  const loadStorageQuota = async () => {
    try {
      const quota = await getStorageQuota();
      setStorageQuota(quota);
    } catch (err) {
      console.error('Erro ao carregar quota:', err);
    }
  };

  const handleLogout = async () => {
    try {
      await logoutUser();
      navigate('/');
    } catch (err) {
      console.error('Erro ao fazer logout:', err);
    }
  };

  const handleUploadSuccess = () => {
    setRefreshTrigger(prev => prev + 1);
    loadStorageQuota();
  };

  const formatBytes = (bytes) => {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Cloud className="w-8 h-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-800">PixelCloud</h1>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-gray-700">
              <User className="w-5 h-5" />
              <span className="text-sm">{user?.email}</span>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition"
            >
              <LogOut className="w-4 h-4" />
              Sair
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Storage Info */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Armazenamento</h2>
          
          {storageQuota && (
            <div>
              <div className="flex justify-between text-sm text-gray-600 mb-2">
                <span>{formatBytes(storageQuota.used)} de {formatBytes(storageQuota.max)}</span>
                <span>{Math.round(storageQuota.percentage)}%</span>
              </div>
              <div className="w-full bg-gray-300 rounded-full h-3">
                <div
                  className="bg-blue-600 h-3 rounded-full transition-all"
                  style={{ width: `${Math.min(storageQuota.percentage, 100)}%` }}
                ></div>
              </div>
            </div>
          )}
        </div>

        {/* File Upload */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Fazer Upload</h2>
          <FileUpload onUploadSuccess={handleUploadSuccess} folder={currentFolder} />
        </div>

        {/* File List */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Meus Arquivos</h2>
          <FileList folder={currentFolder} refreshTrigger={refreshTrigger} />
        </div>
      </main>
    </div>
  );
}
