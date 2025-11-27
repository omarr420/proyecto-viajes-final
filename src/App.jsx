import React, { useState, useEffect } from 'react';
import { initializeApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  addDoc, 
  onSnapshot, 
  doc, 
  deleteDoc, 
  updateDoc,
  serverTimestamp
} from 'firebase/firestore';
import { 
  getAuth, 
  signInAnonymously, 
  onAuthStateChanged
} from 'firebase/auth';
import { 
  MapPin, 
  Calendar, 
  Plus, 
  Trash2, 
  Edit2, 
  ExternalLink, 
  Image as ImageIcon,
  CheckCircle,
  X,
  Plane
} from 'lucide-react';

// --- Configuración de Firebase (TUS DATOS REALES) ---
const firebaseConfig = {
  apiKey: "AIzaSyCxgnG5o4zIfrYEzQsEVegaRAT0iNaGA0I",
  authDomain: "proyectoviajes-a671c.firebaseapp.com",
  projectId: "proyectoviajes-a671c",
  storageBucket: "proyectoviajes-a671c.firebasestorage.app",
  messagingSenderId: "709248568498",
  appId: "1:709248568498:web:c524474ffd2c3ce5e18dab"
};

// Inicializar Firebase con tus datos
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// --- Componentes UI ---

// Componente de Tarjeta (Card)
const DestinationCard = ({ item, onDelete, onEdit, onToggleStatus }) => (
  <div className="group relative bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-slate-100 flex flex-col h-full transform hover:-translate-y-1">
    <div className="relative h-48 overflow-hidden">
      <img 
        src={item.imageUrl || "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=800&q=80"} 
        alt={item.place}
        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=800&q=80" }}
      />
      <div className="absolute top-3 right-3 flex gap-2">
        <button 
          onClick={() => onEdit(item)}
          className="p-2 bg-white/90 backdrop-blur-sm rounded-full text-slate-700 hover:text-blue-600 shadow-sm transition-colors"
          title="Editar"
        >
          <Edit2 size={16} />
        </button>
        <button 
          onClick={() => onDelete(item.id)}
          className="p-2 bg-white/90 backdrop-blur-sm rounded-full text-slate-700 hover:text-red-500 shadow-sm transition-colors"
          title="Eliminar"
        >
          <Trash2 size={16} />
        </button>
      </div>
      <div className="absolute bottom-3 left-3">
        <span className={`px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-md shadow-sm border ${
          item.visited 
            ? 'bg-green-500/90 text-white border-green-400' 
            : 'bg-indigo-500/90 text-white border-indigo-400'
        }`}>
          {item.visited ? 'Visitado' : 'Por Visitar'}
        </span>
      </div>
    </div>

    <div className="p-5 flex flex-col flex-grow">
      <div className="flex justify-between items-start mb-2">
        <h3 className="text-xl font-bold text-slate-800 line-clamp-1">{item.place}</h3>
      </div>
      
      <div className="flex items-center text-slate-500 text-sm mb-3">
        <Calendar size={14} className="mr-1" />
        <span>{item.date ? new Date(item.date).toLocaleDateString() : 'Sin fecha'}</span>
      </div>
      
      <p className="text-slate-600 text-sm mb-4 line-clamp-3 flex-grow">{item.description}</p>
      
      <div className="mt-auto pt-4 border-t border-slate-100 flex justify-between items-center">
        <button 
          onClick={() => onToggleStatus(item)}
          className={`flex items-center text-sm font-medium transition-colors ${
            item.visited ? 'text-green-600 hover:text-green-700' : 'text-slate-400 hover:text-indigo-600'
          }`}
        >
          {item.visited ? <CheckCircle size={16} className="mr-1" /> : <div className="w-4 h-4 border-2 border-slate-300 rounded-full mr-1 hover:border-indigo-500"></div>}
          {item.visited ? 'Completado' : 'Marcar visitado'}
        </button>
        
        {item.externalLink && (
          <a 
            href={item.externalLink} 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-blue-500 hover:text-blue-700 flex items-center text-sm font-medium"
          >
            Más info <ExternalLink size={14} className="ml-1" />
          </a>
        )}
      </div>
    </div>
  </div>
);

// Componente Modal (Formulario)
const Modal = ({ isOpen, onClose, onSubmit, initialData }) => {
  const [formData, setFormData] = useState({
    place: '',
    description: '',
    imageUrl: '',
    externalLink: '',
    date: '',
    visited: false
  });

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    } else {
      setFormData({
        place: '',
        description: '',
        imageUrl: '',
        externalLink: '',
        date: new Date().toISOString().split('T')[0],
        visited: false
      });
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 transition-opacity">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <h2 className="text-xl font-bold text-slate-800">
            {initialData ? 'Editar Destino' : 'Nuevo Destino'}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
            <X size={24} />
          </button>
        </div>
        
        <form onSubmit={(e) => { e.preventDefault(); onSubmit(formData); }} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Lugar / Destino</label>
            <div className="relative">
              <MapPin size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
              <input
                required
                type="text"
                className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none"
                placeholder="Ej. París, Francia"
                value={formData.place}
                onChange={(e) => setFormData({...formData, place: e.target.value})}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Descripción</label>
            <textarea
              required
              rows="3"
              className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none resize-none"
              placeholder="¿Qué planes tienes para este viaje?"
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Fecha Planeada</label>
              <input
                type="date"
                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                value={formData.date}
                onChange={(e) => setFormData({...formData, date: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Estado</label>
              <select 
                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                value={formData.visited}
                onChange={(e) => setFormData({...formData, visited: e.target.value === 'true'})}
              >
                <option value="false">Por Visitar</option>
                <option value="true">Visitado</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">URL de Imagen</label>
            <div className="relative">
              <ImageIcon size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
              <input
                type="url"
                className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="https://ejemplo.com/foto.jpg"
                value={formData.imageUrl}
                onChange={(e) => setFormData({...formData, imageUrl: e.target.value})}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Enlace Externo</label>
            <div className="relative">
              <ExternalLink size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
              <input
                type="url"
                className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="https://maps.google.com..."
                value={formData.externalLink}
                onChange={(e) => setFormData({...formData, externalLink: e.target.value})}
              />
            </div>
          </div>

          <div className="pt-4 flex gap-3">
            <button 
              type="button" 
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors font-medium"
            >
              Cancelar
            </button>
            <button 
              type="submit"
              className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-md shadow-indigo-200 font-medium"
            >
              {initialData ? 'Guardar' : 'Crear'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// --- Componente Principal ---
export default function App() {
  const [user, setUser] = useState(null);
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [filter, setFilter] = useState('all');

  // 1. Autenticación Anónima
  useEffect(() => {
    signInAnonymously(auth).catch((error) => console.error("Error Auth:", error));
    const unsubscribe = onAuthStateChanged(auth, (u) => setUser(u));
    return () => unsubscribe();
  }, []);

  // 2. Leer Datos
  useEffect(() => {
    if (!user) return;
    // Usamos una colección simple llamada 'destinos'
    const q = collection(db, 'destinos');
    
    const unsubscribe = onSnapshot(q, 
      (snapshot) => {
        const data = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        
        data.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
        setDestinations(data);
        setLoading(false);
      },
      (error) => {
        console.error("Error BD:", error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  // CRUD
  const handleAdd = async (data) => {
    if (!user) return;
    try {
      await addDoc(collection(db, 'destinos'), {
        ...data,
        createdAt: serverTimestamp(),
        createdBy: user.uid
      });
      setIsModalOpen(false);
    } catch (error) {
      console.error("Error adding:", error);
    }
  };

  const handleUpdate = async (data) => {
    if (!user || !editingItem) return;
    try {
      const docRef = doc(db, 'destinos', editingItem.id);
      await updateDoc(docRef, { ...data });
      setIsModalOpen(false);
      setEditingItem(null);
    } catch (error) {
      console.error("Error updating:", error);
    }
  };

  const handleDelete = async (id) => {
    if (!user) return;
    if (window.confirm('¿Eliminar destino?')) {
      try {
        await deleteDoc(doc(db, 'destinos', id));
      } catch (error) {
        console.error("Error deleting:", error);
      }
    }
  };

  const handleToggleStatus = async (item) => {
    if (!user) return;
    try {
      const docRef = doc(db, 'destinos', item.id);
      await updateDoc(docRef, { visited: !item.visited });
    } catch (error) {
      console.error("Error toggling:", error);
    }
  };

  const filteredDestinations = destinations.filter(item => {
    if (filter === 'visited') return item.visited;
    if (filter === 'planned') return !item.visited;
    return true;
  });

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      {/* Navbar */}
      <nav className="bg-white/80 backdrop-blur-md sticky top-0 z-40 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2">
              <div className="bg-indigo-600 p-2 rounded-lg text-white">
                <Plane size={24} />
              </div>
              <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">
                WanderList
              </span>
            </div>
            <button 
              onClick={() => { setEditingItem(null); setIsModalOpen(true); }}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-all shadow-md shadow-indigo-200 text-sm font-medium"
            >
              <Plus size={18} />
              <span className="hidden sm:inline">Nuevo Destino</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8 flex flex-col sm:flex-row justify-between items-end gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">Tu Bitácora de Viajes</h1>
            <p className="text-slate-500 mt-1">Organiza tus aventuras.</p>
          </div>
          <div className="flex bg-white p-1 rounded-lg border border-slate-200 shadow-sm">
            <button onClick={() => setFilter('all')} className={`px-4 py-1.5 text-sm rounded-md transition-all ${filter === 'all' ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-slate-600'}`}>Todos</button>
            <button onClick={() => setFilter('planned')} className={`px-4 py-1.5 text-sm rounded-md transition-all ${filter === 'planned' ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-slate-600'}`}>Por Visitar</button>
            <button onClick={() => setFilter('visited')} className={`px-4 py-1.5 text-sm rounded-md transition-all ${filter === 'visited' ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-slate-600'}`}>Visitados</button>
          </div>
        </div>

        {loading && <div className="text-center py-10">Cargando tus viajes...</div>}

        {!loading && filteredDestinations.length === 0 && (
          <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-300">
            <MapPin size={40} className="mx-auto mb-4 text-indigo-300" />
            <h3 className="text-xl font-bold text-slate-800">Nada por aquí</h3>
            <p className="text-slate-500 mb-6">¡Agrega tu primer destino!</p>
            <button onClick={() => setIsModalOpen(true)} className="px-6 py-2 bg-indigo-600 text-white rounded-lg">Agregar</button>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDestinations.map(item => (
            <DestinationCard 
              key={item.id} 
              item={item} 
              onDelete={handleDelete}
              onEdit={(i) => { setEditingItem(i); setIsModalOpen(true); }}
              onToggleStatus={handleToggleStatus}
            />
          ))}
        </div>
      </main>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => { setIsModalOpen(false); setEditingItem(null); }} 
        onSubmit={editingItem ? handleUpdate : handleAdd}
        initialData={editingItem}
      />
    </div>
  );
}