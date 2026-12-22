import React, { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';

export default function AdminDashboard({ membersList = [], activitiesList = [], setActivitiesList, messagesList = [], setMessagesList, onLogout }) {
  const [activeTab, setActiveTab] = useState('overview');
  const [cloudStatus, setCloudStatus] = useState({ ok: null, message: 'Vérification connexion Cloud...' });
  const [isSyncing, setIsSyncing] = useState(false);
  const [localMessages, setLocalMessages] = useState(messagesList);
  const [selectedMessage, setSelectedMessage] = useState(null);

  // États locaux pour le formulaire d'ajout d'une nouvelle activité
  const [newTitle, setNewTitle] = useState('');
  const [newDate, setNewDate] = useState('');
  const [newCategory, setNewCategory] = useState('Formation');
  const [newDescription, setNewDescription] = useState('');
  const [newImage, setNewImage] = useState('');

  const [formRegs] = useState([
    { id: 1, fullName: 'Aminata Ndiaye', phone: '+221 77 123 45 67', activity: 'Agro-business', status: 'Confirmé' }
  ]);

  useEffect(() => {
    setLocalMessages(messagesList);
  }, [messagesList]);

  const updateMessagesState = (updater) => {
    setLocalMessages((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      if (typeof setMessagesList === 'function') {
        setMessagesList(next);
      }
      return next;
    });
  };

  const getGmailReplyUrl = (msg) => {
    const subject = encodeURIComponent(`Re: ${msg.subject || "Message Impact'Elle"}`);
    const body = encodeURIComponent(
      `\n\n--- Message de ${msg.name || ''} (${msg.date || ''}) ---\n${msg.message || ''}`
    );
    return `https://mail.google.com/mail/?authuser=lambaka.tifa@gmail.com&view=cm&fs=1&to=${encodeURIComponent(
      msg.email || ''
    )}&su=${subject}&body=${body}`;
  };

  const handleOpenMessage = async (msg) => {
    setSelectedMessage(msg);
    if (!msg.read) {
      updateMessagesState((prev) =>
        (prev || []).map((m) => (m.id === msg.id ? { ...m, read: true } : m))
      );
      try {
        const saved = JSON.parse(localStorage.getItem('admin_messages') || '[]');
        localStorage.setItem(
          'admin_messages',
          JSON.stringify(saved.map((m) => (m.id === msg.id ? { ...m, read: true } : m)))
        );
      } catch {}
      await supabase.from('messages').update({ read: true }).eq('id', msg.id);
    }
  };

  const handleToggleReadMessage = async (msg) => {
    const nextRead = !msg.read;
    updateMessagesState((prev) =>
      (prev || []).map((m) => (m.id === msg.id ? { ...m, read: nextRead } : m))
    );
    if (selectedMessage?.id === msg.id) {
      setSelectedMessage({ ...msg, read: nextRead });
    }
    try {
      const saved = JSON.parse(localStorage.getItem('admin_messages') || '[]');
      localStorage.setItem(
        'admin_messages',
        JSON.stringify(saved.map((m) => (m.id === msg.id ? { ...m, read: nextRead } : m)))
      );
    } catch {}
    const { error } = await supabase.from('messages').update({ read: nextRead }).eq('id', msg.id);
    if (error) {
      alert(`Erreur mise à jour lecture : ${error.message}`);
    }
  };

  const handleDeleteMessage = async (msgId) => {
    if (!window.confirm('Supprimer définitivement ce message ?')) return;
    updateMessagesState((prev) => (prev || []).filter((m) => m.id !== msgId));
    if (selectedMessage?.id === msgId) {
      setSelectedMessage(null);
    }
    try {
      const saved = JSON.parse(localStorage.getItem('admin_messages') || '[]');
      localStorage.setItem('admin_messages', JSON.stringify(saved.filter((m) => m.id !== msgId)));
    } catch {}
    const { error } = await supabase.from('messages').delete().eq('id', msgId);
    if (error) {
      alert(`Erreur suppression message : ${error.message}`);
    }
  };

  // Test immédiat de la connexion Supabase à l'ouverture de l'Admin
  useEffect(() => {
    const checkCloud = async () => {
      try {
        const { data, error } = await supabase.from('activities').select('id');
        if (error) {
          setCloudStatus({ ok: false, message: `Erreur Supabase : ${error.message}` });
        } else {
          setCloudStatus({ ok: true, message: `Cloud connecté (${data.length} activité(s) en ligne)` });
        }
      } catch (err) {
        setCloudStatus({ ok: false, message: `Connexion impossible : ${err.message}` });
      }
    };
    checkCloud();
  }, [activitiesList.length]);

  // Envoyer toutes les activités présentes sur l'ordinateur vers Supabase
  const handlePushLocalToCloud = async () => {
    setIsSyncing(true);
    try {
      const payload = activitiesList.map((act) => ({
        id: act.id,
        title: act.title,
        date: act.date,
        category: act.category || 'Formation',
        status: act.status || 'Publié',
        description: act.description || '',
        image: act.image || ''
      }));

      const { error } = await supabase.from('activities').upsert(payload, { onConflict: 'id' });
      if (error) {
        alert(`Échec synchronisation : ${error.message}`);
      } else {
        setCloudStatus({ ok: true, message: `Cloud connecté (${payload.length} activité(s) en ligne)` });
        alert(`${payload.length} activité(s) synchronisée(s) avec succès ! Recharge la page sur ton téléphone.`);
      }
    } catch (err) {
      alert(`Erreur réseau : ${err.message}`);
    } finally {
      setIsSyncing(false);
    }
  };

  // Gestion de l'upload d'image locale optimisée PC & Smartphone
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const maxSize = 800;
        let { width, height } = img;

        if (width > maxSize || height > maxSize) {
          if (width >= height) {
            height = Math.round((height * maxSize) / width);
            width = maxSize;
          } else {
            width = Math.round((width * maxSize) / height);
            height = maxSize;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, width, height);

        setNewImage(canvas.toDataURL('image/jpeg', 0.75));
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  // Fonction pour ajouter une activité
  const handleAddActivity = async (e) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDate) return;

    const newActivityObj = {
      id: Date.now(),
      title: newTitle.trim(),
      date: newDate,
      category: newCategory.trim() || 'Formation',
      status: 'Publié',
      description: newDescription.trim() || 'Aucune description fournie.',
      image: newImage || 'https://images.unsplash.com/photo-1531206715517-5c0ba140b2b8?auto=format&fit=crop&q=80&w=800'
    };

    const { error } = await supabase.from('activities').insert([newActivityObj]);
    if (error) {
      alert(`Attention : enregistré sur cet appareil uniquement. Erreur Cloud : ${error.message}`);
    } else {
      alert('Activité ajoutée et publiée sur PC et Smartphone !');
    }

    setActivitiesList((prev) => [newActivityObj, ...prev]);

    setNewTitle('');
    setNewDate('');
    setNewCategory('Formation');
    setNewDescription('');
    setNewImage('');
  };

  // Basculer l'affichage public d'une activité (Publié <-> Masqué)
  const handleToggleStatus = async (act) => {
    const nextStatus = act.status === 'Publié' ? 'Masqué' : 'Publié';

    setActivitiesList((prev) =>
      prev.map((item) =>
        item.id === act.id ? { ...item, status: nextStatus } : item
      )
    );

    const { error } = await supabase
      .from('activities')
      .update({ status: nextStatus })
      .eq('id', act.id);

    if (error) {
      alert(`Erreur mise à jour Cloud : ${error.message}`);
    }
  };

  // Fonction pour supprimer une activité
  const handleDeleteActivity = async (id) => {
    if (window.confirm('Voulez-vous vraiment supprimer cette activité ?')) {
      const { error } = await supabase.from('activities').delete().eq('id', id);
      if (error) {
        alert(`Erreur suppression Cloud : ${error.message}`);
      }
      setActivitiesList(activitiesList.filter(act => act.id !== id));
    }
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-stone-100 flex flex-col md:flex-row">
      {/* Sidebar de navigation Admin */}
      <aside className="w-full md:w-64 bg-stone-900 text-stone-300 flex flex-col justify-between p-6 shadow-md">
        <div>
          <div className="flex items-center space-x-3 mb-8">
            <div className="w-9 h-9 bg-emerald-600 text-white flex items-center justify-center font-bold rounded-xl shadow-md">
              I
            </div>
            <div>
              <h2 className="text-white font-bold text-base">Admin Impact'Elle</h2>
              <span className="text-xs text-emerald-400 font-medium">Gestion Centrale</span>
            </div>
          </div>

          <nav className="space-y-1.5 text-sm font-medium">
            <button 
              onClick={() => setActiveTab('overview')} 
              className={`w-full text-left px-4 py-2.5 rounded-xl transition-colors cursor-pointer ${activeTab === 'overview' ? 'bg-emerald-800 text-white font-bold shadow-sm' : 'hover:bg-stone-800'}`}
            >
              📊 Vue d'ensemble
            </button>
            <button 
              onClick={() => setActiveTab('activities')} 
              className={`w-full text-left px-4 py-2.5 rounded-xl transition-colors cursor-pointer ${activeTab === 'activities' ? 'bg-emerald-800 text-white font-bold shadow-sm' : 'hover:bg-stone-800'}`}
            >
              📅 Activités ({activitiesList.length})
            </button>
            <button 
              onClick={() => setActiveTab('members')} 
              className={`w-full text-left px-4 py-2.5 rounded-xl transition-colors cursor-pointer ${activeTab === 'members' ? 'bg-emerald-800 text-white font-bold shadow-sm' : 'hover:bg-stone-800'}`}
            >
              👥 Adhésions ({membersList.length})
            </button>
         
            <button 
              onClick={() => setActiveTab('contacts')} 
              className={`w-full text-left px-4 py-2.5 rounded-xl transition-colors cursor-pointer ${activeTab === 'contacts' ? 'bg-emerald-800 text-white font-bold shadow-sm' : 'hover:bg-stone-800'}`}
            >
              ✉️ Messages ({localMessages.length})
            </button>
          </nav>
        </div>

        <div className="pt-6 border-t border-stone-800">
          <button 
            onClick={onLogout}
            className="w-full text-left px-4 py-3 rounded-xl text-xs text-red-400 hover:bg-stone-800 font-bold transition-colors cursor-pointer flex items-center gap-2"
          >
            🔓 Se déconnecter / Quitter
          </button>
        </div>
      </aside>

      {/* Contenu principal du Dashboard */}
      <main className="flex-1 min-w-0 p-6 md:p-10 overflow-y-auto">
        {/* Bandeau d'état de synchronisation Cloud */}
        <div className={`mb-6 p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
          cloudStatus.ok === false
            ? 'bg-red-50 border-red-200 text-red-800'
            : 'bg-emerald-50 border-emerald-200 text-emerald-900'
        }`}>
          <div className="text-xs font-bold">
            {cloudStatus.ok === false ? '⚠️ ' : '☁️ '}
            {cloudStatus.message}
          </div>
          <button
            type="button"
            onClick={handlePushLocalToCloud}
            disabled={isSyncing}
            className="bg-stone-900 text-emerald-400 text-xs font-bold px-4 py-2 rounded-xl hover:bg-stone-800 transition-colors cursor-pointer shrink-0"
          >
            {isSyncing ? 'Synchronisation...' : '☁️ Envoyer mes activités locales vers le Cloud'}
          </button>
        </div>

        {activeTab === 'overview' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-black text-stone-900">Tableau de Bord</h1>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl shadow-sm border border-stone-200">
                <p className="text-xs text-stone-500 font-bold uppercase tracking-wider">Adhésions</p>
                <p className="text-3xl font-black text-emerald-800 mt-2">{membersList.length}</p>
              </div>
              <div className="bg-white p-5 rounded-2xl shadow-sm border border-stone-200">
                <p className="text-xs text-stone-500 font-bold uppercase tracking-wider">Activités</p>
                <p className="text-3xl font-black text-stone-900 mt-2">{activitiesList.length}</p>
              </div>
              <div className="bg-white p-5 rounded-2xl shadow-sm border border-stone-200">
                <p className="text-xs text-stone-500 font-bold uppercase tracking-wider">Inscriptions Form.</p>
                <p className="text-3xl font-black text-stone-900 mt-2">{formRegs.length}</p>
              </div>
              <div className="bg-white p-5 rounded-2xl shadow-sm border border-stone-200">
                <p className="text-xs text-stone-500 font-bold uppercase tracking-wider">Messages</p>
                <p className="text-3xl font-black text-stone-900 mt-2">{localMessages.length}</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'members' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-black text-stone-900">
              Gestion des Adhésions ({membersList.length})
            </h1>

            <div className="bg-white rounded-2xl shadow-sm border border-stone-200 p-6">
              {membersList.length === 0 ? (
                <p className="text-stone-500 text-sm py-8 text-center">
                  Aucun membre inscrit pour le moment.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-stone-200 text-xs font-bold uppercase tracking-wider text-stone-500 bg-stone-50/70">
                        <th className="py-3 px-4">Nom</th>
                        <th className="py-3 px-4">Prénom</th>
                        <th className="py-3 px-4">Adresse</th>
                        <th className="py-3 px-4">Numéro</th>
                        <th className="py-3 px-4">Activité ou profession</th>
                        <th className="py-3 px-4">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {membersList.map((member, index) => (
                        <tr key={member.id || index} className="border-b border-stone-100 hover:bg-stone-50">
                          <td className="py-3 px-4 font-bold text-stone-900">{member.lastName || '-'}</td>
                          <td className="py-3 px-4 font-semibold text-stone-800">{member.firstName || '-'}</td>
                          <td className="py-3 px-4 text-stone-600">{member.address || '-'}</td>
                          <td className="py-3 px-4 text-stone-700 font-medium">{member.phone || '-'}</td>
                          <td className="py-3 px-4">
                            <span className="px-2.5 py-1 bg-emerald-50 text-emerald-800 text-xs font-bold rounded-lg">
                              {member.activity || '-'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-xs text-stone-400">{member.date || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'activities' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-black text-stone-900">Gestion des Activités</h1>
            
            <div className="bg-white rounded-2xl shadow-sm border border-stone-200 p-6">
              <h3 className="font-bold text-stone-800 text-base mb-4">Ajouter une nouvelle activité</h3>
              <form onSubmit={handleAddActivity} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">Titre de l'activité</label>
                    <input 
                      type="text" 
                      value={newTitle} 
                      onChange={(e) => setNewTitle(e.target.value)} 
                      placeholder="Ex: Conférence sur l'Agro-business"
                      className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-800"
                      required 
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">Date</label>
                    <input 
                      type="date" 
                      value={newDate} 
                      onChange={(e) => setNewDate(e.target.value)} 
                      className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-800"
                      required 
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">Catégorie</label>
                    <input 
                      type="text" 
                      value={newCategory} 
                      onChange={(e) => setNewCategory(e.target.value)} 
                      placeholder="Ex: Formation, Atelier, Conférence"
                      className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-800"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                      Image de l'activité
                    </label>
                    <div className="flex items-center gap-3">
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={handleImageChange}
                        className="w-full text-sm text-stone-500
                          file:mr-4 file:py-2 file:px-4
                          file:rounded-xl file:border-0
                          file:text-xs file:font-bold
                          file:bg-emerald-50 file:text-emerald-800
                          hover:file:bg-emerald-100 cursor-pointer border border-stone-200 rounded-xl p-1 bg-white shadow-sm"
                      />
                      {newImage && (
                        <div className="relative w-12 h-12 rounded-xl overflow-hidden border border-stone-200 bg-stone-900 shrink-0">
                          <img 
                            src={newImage} 
                            alt="Aperçu" 
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">Description</label>
                  <textarea 
                    value={newDescription} 
                    onChange={(e) => setNewDescription(e.target.value)} 
                    placeholder="Détails de l'activité..."
                    rows="3"
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-800"
                  ></textarea>
                </div>

                <button 
                  type="submit"
                  className="bg-stone-900 text-emerald-400 font-bold text-xs uppercase tracking-wider px-6 py-3 rounded-xl shadow-md hover:bg-stone-800 transition-all cursor-pointer"
                >
                  Publier l'activité
                </button>
              </form>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-stone-200 p-6 space-y-4">
              <h3 className="font-bold text-stone-800 text-base mb-2">Activités enregistrées</h3>
              {activitiesList.length === 0 ? (
                <p className="text-stone-500 text-sm py-4">Aucune activité enregistrée.</p>
              ) : (
                activitiesList.map(act => (
                  <div key={act.id} className="flex flex-col sm:flex-row sm:justify-between sm:items-center p-4 rounded-xl border border-stone-100 bg-stone-50/50 gap-4">
                    <div className="flex items-center gap-4 min-w-0">
                      {act.image && (
                        <img 
                          src={act.image} 
                          alt={act.title} 
                          className="w-14 h-14 object-cover rounded-xl border border-stone-200 shrink-0"
                        />
                      )}
                      <div className="min-w-0">
                        <h4 className="font-bold text-stone-800 break-words">{act.title}</h4>
                        <p className="text-xs text-stone-500 mt-0.5">Date : {act.date} | Catégorie : {act.category || 'Général'}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(act)}
                        className={`px-3 py-1 text-xs font-bold rounded-full transition-colors cursor-pointer ${
                          act.status === 'Publié'
                            ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                            : 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                        }`}
                      >
                        {act.status === 'Publié' ? '● Publié' : '○ Masqué'}
                      </button>
                      <button 
                        onClick={() => handleDeleteActivity(act.id)}
                        className="text-red-500 hover:text-red-700 text-xs font-bold px-2.5 py-1 bg-red-50 rounded-lg cursor-pointer"
                      >
                        Supprimer
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'formreg' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-black text-stone-900">Inscriptions aux Formations</h1>
            <div className="bg-white rounded-2xl shadow-sm border border-stone-200 p-6 space-y-4">
              {formRegs.map(reg => (
                <div key={reg.id} className="flex justify-between items-center p-4 rounded-xl border border-stone-100 bg-stone-50/50">
                  <div>
                    <h3 className="font-bold text-stone-800">{reg.fullName}</h3>
                    <p className="text-xs text-stone-500 mt-0.5">Tél : {reg.phone} | Activité : {reg.activity}</p>
                  </div>
                  <span className="px-3 py-1 bg-blue-100 text-blue-800 text-xs font-bold rounded-full">
                    {reg.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'contacts' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-black text-stone-900">Messages de Contact</h1>
            <div className="bg-white rounded-2xl shadow-sm border border-stone-200 p-6 space-y-4">
              {localMessages.length === 0 ? (
                <p className="text-stone-500 text-sm py-4">Aucun message reçu pour le moment.</p>
              ) : (
                localMessages.map(c => (
                  <div
                    key={c.id}
                    className={`p-4 rounded-xl border space-y-1 ${
                      c.read ? 'border-stone-200 bg-stone-50/70' : 'border-emerald-300 bg-white'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold text-stone-800">
                          {c.name} <span className="text-xs font-normal text-stone-500">({c.email})</span>
                        </h3>
                        <span
                          className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                            c.read ? 'bg-stone-200 text-stone-700' : 'bg-emerald-100 text-emerald-900'
                          }`}
                        >
                          {c.read ? 'Lu' : 'Non lu'}
                        </span>
                      </div>
                      <span className="text-xs text-stone-400">{c.date}</span>
                    </div>
                    {c.subject && (
                      <p className="text-xs font-bold text-emerald-800">Sujet : {c.subject}</p>
                    )}
                    {c.phone && (
                      <p className="text-xs text-stone-500">Tél : {c.phone}</p>
                    )}
                    <p className="text-sm text-stone-600 pt-1 break-words line-clamp-3">{c.message}</p>

                    <div className="flex flex-wrap items-center gap-2 pt-3 mt-2 border-t border-stone-100">
                      <button
                        type="button"
                        onClick={() => handleOpenMessage(c)}
                        className="text-xs font-bold px-3 py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-white transition-colors cursor-pointer"
                      >
                        Lire
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleReadMessage(c)}
                        className="text-xs font-bold px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 transition-colors cursor-pointer"
                      >
                        {c.read ? 'Marquer non lu' : 'Marquer lu'}
                      </button>
                      {c.email && (
                        <a
                          href={getGmailReplyUrl(c)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-bold px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 transition-colors"
                        >
                          Répondre (Gmail)
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeleteMessage(c.id)}
                        className="text-xs font-bold px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 transition-colors cursor-pointer ml-auto"
                      >
                        Supprimer
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {selectedMessage && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-xl space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-lg font-black text-stone-900">
                    {selectedMessage.subject || 'Message de contact'}
                  </h3>
                  <p className="text-xs text-stone-500 mt-0.5">
                    {selectedMessage.name} • {selectedMessage.email} • {selectedMessage.date}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedMessage(null)}
                  className="text-stone-400 hover:text-stone-700 font-bold text-lg cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div className="bg-stone-50 border border-stone-200 rounded-xl p-4 text-sm text-stone-800 whitespace-pre-line max-h-72 overflow-y-auto">
                {selectedMessage.message}
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => handleToggleReadMessage(selectedMessage)}
                  className="text-xs font-bold px-3.5 py-2 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 cursor-pointer"
                >
                  {selectedMessage.read ? 'Marquer non lu' : 'Marquer lu'}
                </button>
                {selectedMessage.email && (
                  <a
                    href={getGmailReplyUrl(selectedMessage)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-bold px-4 py-2 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white"
                  >
                    Répondre depuis lambaka.tifa@gmail.com
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => handleDeleteMessage(selectedMessage.id)}
                  className="text-xs font-bold px-3.5 py-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 cursor-pointer"
                >
                  Supprimer
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
