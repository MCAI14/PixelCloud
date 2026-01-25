import React, { useState, useEffect } from 'react';
import { File, Trash2, Download, Edit2, Check, X } from 'lucide-react';
import { deleteFile, renameFile, downloadFile, listUserFiles } from '../services/storageService';
import { formatBytes } from '../utils/helpers';

export default function FileList({ folder = 'root', refreshTrigger }) {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');

  useEffect(() => {
    loadFiles();
  }, [folder, refreshTrigger]);

  const loadFiles = async () => {
    try {
      setLoading(true);
      const userFiles = await listUserFiles(folder);
      setFiles(userFiles);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (fileId, filePath) => {
    if (!window.confirm('Tem certeza que deseja deletar este arquivo?')) return;

    try {
      await deleteFile(fileId, filePath);
      setFiles(files.filter(f => f.id !== fileId));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRename = async (fileId) => {
    if (!editName.trim()) return;

    try {
      await renameFile(fileId, editName);
      setFiles(files.map(f => f.id === fileId ? { ...f, name: editName } : f));
      setEditingId(null);
      setEditName('');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDownload = async (filePath, fileName) => {
    try {
      await downloadFile(filePath, fileName);
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return <div className="text-center py-8 text-gray-500">Carregando arquivos...</div>;
  }

  if (files.length === 0) {
    return <div className="text-center py-8 text-gray-500">Nenhum arquivo nesta pasta</div>;
  }

  return (
    <div className="space-y-2">
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded">
          {error}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-100 border-b">
            <tr>
              <th className="px-4 py-2 text-left font-semibold">Nome</th>
              <th className="px-4 py-2 text-left font-semibold">Tamanho</th>
              <th className="px-4 py-2 text-left font-semibold">Data</th>
              <th className="px-4 py-2 text-right font-semibold">Ações</th>
            </tr>
          </thead>
          <tbody>
            {files.map((file) => (
              <tr key={file.id} className="border-b hover:bg-gray-50">
                <td className="px-4 py-3 flex items-center gap-2">
                  <File className="w-4 h-4 text-gray-400" />
                  {editingId === file.id ? (
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="border rounded px-2 py-1 flex-1"
                      autoFocus
                    />
                  ) : (
                    <span>{file.name}</span>
                  )}
                </td>
                <td className="px-4 py-3 text-gray-600">
                  {formatBytes(file.size)}
                </td>
                <td className="px-4 py-3 text-gray-600 text-xs">
                  {new Date(file.uploadedAt?.toDate?.() || file.uploadedAt).toLocaleDateString('pt-BR')}
                </td>
                <td className="px-4 py-3 text-right flex justify-end gap-2">
                  {editingId === file.id ? (
                    <>
                      <button
                        onClick={() => handleRename(file.id)}
                        className="text-green-600 hover:text-green-700"
                        title="Confirmar"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setEditingId(null)}
                        className="text-gray-600 hover:text-gray-700"
                        title="Cancelar"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => {
                          setEditingId(file.id);
                          setEditName(file.name);
                        }}
                        className="text-blue-600 hover:text-blue-700"
                        title="Renomear"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDownload(file.path, file.name)}
                        className="text-green-600 hover:text-green-700"
                        title="Baixar"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(file.id, file.path)}
                        className="text-red-600 hover:text-red-700"
                        title="Deletar"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
