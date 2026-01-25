import React, { useRef, useState } from 'react';
import { Cloud, Upload, X } from 'lucide-react';
import { uploadFile } from '../services/storageService';

export default function FileUpload({ onUploadSuccess, folder = 'root' }) {
  const fileInputRef = useRef(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState('');

  const handleFileSelect = async (e) => {
    const files = e.target.files;
    if (!files) return;

    setError('');
    setIsUploading(true);

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        await uploadFile(file, folder);
        setUploadProgress(((i + 1) / files.length) * 100);
      }
      
      setUploadProgress(0);
      onUploadSuccess?.();
      fileInputRef.current.value = '';
    } catch (err) {
      setError(err.message);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="border-2 border-dashed border-blue-300 rounded-lg p-8 text-center bg-blue-50">
      <input
        ref={fileInputRef}
        type="file"
        onChange={handleFileSelect}
        multiple
        disabled={isUploading}
        className="hidden"
        accept="*/*"
      />

      <div className="flex justify-center mb-4">
        {isUploading ? (
          <Cloud className="w-12 h-12 text-blue-500 animate-bounce" />
        ) : (
          <Upload className="w-12 h-12 text-blue-500" />
        )}
      </div>

      <h3 className="text-lg font-semibold text-gray-800 mb-2">
        {isUploading ? 'Enviando arquivos...' : 'Arraste arquivos aqui'}
      </h3>

      <p className="text-gray-600 mb-4">
        ou <button
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="text-blue-600 hover:underline font-semibold disabled:text-gray-400"
        >
          clique para selecionar
        </button>
      </p>

      {isUploading && (
        <div className="w-full bg-gray-300 rounded-full h-2 mb-2">
          <div
            className="bg-blue-600 h-2 rounded-full transition-all"
            style={{ width: `${uploadProgress}%` }}
          ></div>
        </div>
      )}

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded mt-4 flex justify-between items-center">
          <span>{error}</span>
          <X
            className="w-4 h-4 cursor-pointer"
            onClick={() => setError('')}
          />
        </div>
      )}
    </div>
  );
}
