import { 
  ref, 
  uploadBytes, 
  deleteObject, 
  listAll,
  getDownloadURL,
  getBytes
} from 'firebase/storage';
import { 
  collection, 
  addDoc, 
  query, 
  where, 
  getDocs, 
  deleteDoc,
  updateDoc,
  doc
} from 'firebase/firestore';
import { storage, db, auth } from './firebase';

// Upload arquivo
export const uploadFile = async (file, folder = 'root') => {
  try {
    const userId = auth.currentUser?.uid;
    if (!userId) throw new Error('Usuário não autenticado');

    const fileRef = ref(storage, `users/${userId}/${folder}/${file.name}`);
    await uploadBytes(fileRef, file);
    
    // Salvar metadados no Firestore
    const downloadURL = await getDownloadURL(fileRef);
    const docRef = await addDoc(collection(db, 'files'), {
      userId,
      name: file.name,
      folder,
      size: file.size,
      type: file.type,
      url: downloadURL,
      path: `users/${userId}/${folder}/${file.name}`,
      uploadedAt: new Date(),
      lastModified: new Date(file.lastModified)
    });

    return { id: docRef.id, ...file, url: downloadURL };
  } catch (error) {
    console.error('Erro ao fazer upload:', error);
    throw error;
  }
};

// Listar arquivos do usuário
export const listUserFiles = async (folder = 'root') => {
  try {
    const userId = auth.currentUser?.uid;
    if (!userId) throw new Error('Usuário não autenticado');

    const q = query(
      collection(db, 'files'),
      where('userId', '==', userId),
      where('folder', '==', folder)
    );

    const querySnapshot = await getDocs(q);
    const files = [];
    
    querySnapshot.forEach((doc) => {
      files.push({ id: doc.id, ...doc.data() });
    });

    return files;
  } catch (error) {
    console.error('Erro ao listar arquivos:', error);
    throw error;
  }
};

// Deletar arquivo
export const deleteFile = async (fileId, filePath) => {
  try {
    // Deletar do Storage
    const fileRef = ref(storage, filePath);
    await deleteObject(fileRef);

    // Deletar do Firestore
    await deleteDoc(doc(db, 'files', fileId));
    
    return true;
  } catch (error) {
    console.error('Erro ao deletar arquivo:', error);
    throw error;
  }
};

// Obter informações de cota de armazenamento
export const getStorageQuota = async () => {
  try {
    const userId = auth.currentUser?.uid;
    if (!userId) throw new Error('Usuário não autenticado');

    const q = query(
      collection(db, 'files'),
      where('userId', '==', userId)
    );

    const querySnapshot = await getDocs(q);
    let totalSize = 0;

    querySnapshot.forEach((doc) => {
      totalSize += doc.data().size || 0;
    });

    const maxStorage = 5 * 1024 * 1024 * 1024; // 5GB
    return {
      used: totalSize,
      max: maxStorage,
      percentage: (totalSize / maxStorage) * 100
    };
  } catch (error) {
    console.error('Erro ao obter quota:', error);
    throw error;
  }
};

// Renomear arquivo
export const renameFile = async (fileId, newName) => {
  try {
    await updateDoc(doc(db, 'files', fileId), {
      name: newName
    });
    return true;
  } catch (error) {
    console.error('Erro ao renomear arquivo:', error);
    throw error;
  }
};

// Baixar arquivo
export const downloadFile = async (filePath, fileName) => {
  try {
    const fileRef = ref(storage, filePath);
    const bytes = await getBytes(fileRef);
    
    // Criar blob e disparar download
    const blob = new Blob([bytes]);
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  } catch (error) {
    console.error('Erro ao baixar arquivo:', error);
    throw error;
  }
};
