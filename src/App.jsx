import React, { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';
import Hero from './Hero';
import About from './About';
import Activities from './Activities';
import Gallery from './Gallery';
import Contact from './Contact';
import FormReg from './FormReg';
import AdminDashboard from './AdminDashboard';

const INITIAL_ACTIVITIES = [
  { 
    id: 1, 
    title: 'Atelier Leadership Féminin', 
    date: '2026-09-10', 
    category: 'Formation', 
    status: 'Publié', 
    description: 'Atelier pratique sur le renforcement des capacités managériales.',
    image: 'https://images.unsplash.com/photo-1531206715517-5c0ba140b2b8?auto=format&fit=crop&q=80&w=400' 
  }
];

export default function App() {
  const [activePage, setActivePage] = useState('home');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // --- ÉTAT GLOBAL DES MEMBRES AVEC SAUVEGARDE LOCALE ---
  const [membersList, setMembersList] = useState(() => {
    try {
      const saved = localStorage.getItem('impactelle_members');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('impactelle_members', JSON.stringify(membersList));
    } catch (err) {
      console.warn('Erreur sauvegarde membres dans le stockage local :', err);
    }
  }, [membersList]);

  // --- ÉTAT GLOBAL DES ACTIVITÉS AVEC SAUVEGARDE LOCALE ---
  const [activitiesList, setActivitiesList] = useState(() => {
    try {
      const saved = localStorage.getItem('impactelle_activities');
      return saved ? JSON.parse(saved) : INITIAL_ACTIVITIES;
    } catch {
      return INITIAL_ACTIVITIES;
    }
  });

  // Sauvegarde automatique à chaque ajout, modification ou suppression
  useEffect(() => {
    try {
      localStorage.setItem('impactelle_activities', JSON.stringify(activitiesList));
    } catch (err) {
      console.warn('Image trop volumineuse pour le stockage local, conservée en mémoire :', err);
    }
  }, [activitiesList]);

  // --- ÉTAT GLOBAL DES MESSAGES ---
  const [messagesList, setMessagesList] = useState(() => {
    try {
      const saved = localStorage.getItem('admin_messages');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // --- CHARGEMENT DEPUIS SUPABASE (PC & SMARTPHONE) ---
  useEffect(() => {
    const fetchCloudData = async () => {
      try {
        const { data: actsData, error: actsError } = await supabase
          .from('activities')
          .select('*')
          .order('id', { ascending: false });

        if (!actsError && actsData && actsData.length > 0) {
          setActivitiesList(actsData);
          try {
            localStorage.setItem('impactelle_activities', JSON.stringify(actsData));
          } catch {}
        }

        const { data: membersData, error: membersError } = await supabase
          .from('members')
          .select('*')
          .order('id', { ascending: false });

        if (!membersError && membersData) {
          setMembersList(membersData);
          try {
            localStorage.setItem('impactelle_members', JSON.stringify(membersData));
          } catch {}
        }

        const { data: msgsData, error: msgsError } = await supabase
          .from('messages')
          .select('*')
          .order('id', { ascending: false });

        if (!msgsError && msgsData) {
          setMessagesList(msgsData);
          try {
            localStorage.setItem('admin_messages', JSON.stringify(msgsData));
          } catch {}
        }
      } catch (err) {
        console.warn('Mode hors ligne / repli local :', err);
      }
    };

    fetchCloudData();
  }, []);

  // Synchronisation de l'ajout d'un membre vers Supabase
  const handleUpdateMembers = (updater) => {
    setMembersList((prev) => {
      const nextList = typeof updater === 'function' ? updater(prev) : updater;
      const latestMember = nextList[0];
      if (latestMember) {
        supabase.from('members').upsert([latestMember]).then(({ error }) => {
          if (error) console.error('Erreur sync membre Supabase:', error);
        });
      }
      return nextList;
    });
  };

  // États pour l'authentification Admin
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState(false);

  // Fonction de navigation globale
  const navigateTo = (page, e) => {
    if (e) e.preventDefault();
    setActivePage(page);
    setIsMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (username === 'impactelle' && password === '25082026') {
      setIsAuthenticated(true);
      setLoginError(false);
    } else {
      setLoginError(true);
    }
  };

  // 1. Écran de connexion Admin
  if (activePage === 'admin' && !isAuthenticated) {
    return (
      <div className="min-h-screen overflow-x-hidden flex items-center justify-center bg-stone-100 px-4">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-lg border border-stone-200 p-8 relative">
          <button 
            onClick={(e) => navigateTo('home', e)} 
            className="absolute top-4 right-4 text-stone-400 hover:text-stone-700 text-sm font-bold cursor-pointer"
          >
            ✕ Quitter
          </button>

          <div className="text-center mb-8">
            <div className="w-12 h-12 bg-emerald-800 text-white flex items-center justify-center font-black text-xl rounded-2xl mx-auto mb-3 shadow-md">
              I
            </div>
            <h1 className="text-2xl font-black text-stone-900">Administration</h1>
            <p className="text-xs text-stone-500 uppercase tracking-wider font-bold mt-1">Impact'Elle - Connexion sécurisée</p>
          </div>

          {loginError && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded-xl text-center">
              Identifiant ou mot de passe incorrect.
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">Identifiant</label>
              <input 
                type="text" 
                value={username} 
                onChange={(e) => setUsername(e.target.value)}
                placeholder="impactelle"
                className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-emerald-800 text-sm"
                required 
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">Mot de passe</label>
              <input 
                type="password" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-emerald-800 text-sm"
                required 
              />
            </div>
            <button 
              type="submit"
              className="w-full bg-stone-900 text-emerald-400 font-bold text-xs uppercase tracking-wider py-3.5 rounded-xl shadow-md hover:bg-stone-800 transition-all cursor-pointer mt-2"
            >
              Se connecter
            </button>
          </form>
        </div>
      </div>
    );
  }

  // 2. Dashboard Admin
  if (activePage === 'admin' && isAuthenticated) {
    return (
      <AdminDashboard 
        membersList={membersList}
        activitiesList={activitiesList}
        setActivitiesList={setActivitiesList}
        messagesList={messagesList}
        onLogout={() => {
          setIsAuthenticated(false);
          navigateTo('home');
        }} 
      />
    );
  }

  // On filtre uniquement les activités publiées pour le site public
  const publishedActivities = activitiesList.filter(act => act.status === 'Publié');

  // 3. Affichage normal du site
  return (
    <div className="min-h-screen overflow-x-hidden bg-stone-50/50 text-stone-900 font-sans antialiased selection:bg-stone-900 selection:text-white">
      
      {/* BANDEAU SUPÉRIEUR */}
      <aside aria-label="Annonce d'actualité" className="bg-gradient-to-r from-stone-900 via-emerald-900 to-stone-900 text-stone-100 text-xs py-2.5 px-4 shadow-sm">
        <marquee> 
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-2">
          <div className="flex items-center space-x-2">
             <span className="bg-emerald-700 text-white font-black px-2.5 py-0.5 rounded-full text-[10px] uppercase tracking-wider shadow-sm">
              Impactelle
            </span>
            <span className="truncate text-stone-200 font-medium">
              Mobilisation pour l'autonomisation économique et le leadership des femmes.
            </span>
           
          </div>
        
        </div>
        </marquee> 
      </aside>
      

      {/* NAVIGATION MODERNE */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-stone-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          
          {/* Logo */}
          <a href="#home" onClick={(e) => navigateTo('home', e)} className="flex items-center space-x-3 cursor-pointer">
            <div className="w-10 h-10 bg-gradient-to-tr from-stone-900 to-emerald-800 text-white flex items-center justify-center font-black text-xl rounded-2xl shadow-md shadow-stone-900/10">
              I
            </div>
            <div className="flex flex-col">
              <span className="text-2xl font-black bg-gradient-to-r from-stone-900 via-emerald-900 to-stone-800 bg-clip-text text-transparent tracking-tight">
                Impact'Elle
              </span>
              <span className="text-[10px] uppercase tracking-widest text-emerald-700 font-bold -mt-0.5">
                Ensemble vers l'Égalité
              </span>
            </div>
          </a>

          {/* Menu Nav Desktop */}
          <nav className="hidden md:flex items-center space-x-8 font-semibold text-sm text-stone-600">
            <a 
              href="#home" 
              onClick={(e) => navigateTo('home', e)}
              className={`transition-colors pb-1 relative cursor-pointer ${activePage === 'home' ? 'text-emerald-800 font-bold after:absolute after:bottom-0 after:left-0 after:w-full after:h-0.5 after:bg-emerald-800' : 'hover:text-emerald-800'}`}
            >
              Accueil
            </a>
            <a 
              href="#qui-sommes-nous" 
              onClick={(e) => navigateTo('about', e)}
              className={`transition-colors pb-1 relative cursor-pointer ${activePage === 'about' ? 'text-emerald-800 font-bold after:absolute after:bottom-0 after:left-0 after:w-full after:h-0.5 after:bg-emerald-800' : 'hover:text-emerald-800'}`}
            >
              Qui sommes-nous
            </a>
            <a 
              href="#activites" 
              onClick={(e) => navigateTo('activities', e)}
              className={`transition-colors pb-1 relative cursor-pointer ${activePage === 'activities' ? 'text-emerald-800 font-bold after:absolute after:bottom-0 after:left-0 after:w-full after:h-0.5 after:bg-emerald-800' : 'hover:text-emerald-800'}`}
            >
              Nos activités
            </a>
            <a 
              href="#galerie" 
              onClick={(e) => navigateTo('gallery', e)}
              className={`transition-colors pb-1 relative cursor-pointer ${activePage === 'gallery' ? 'text-emerald-800 font-bold after:absolute after:bottom-0 after:left-0 after:w-full after:h-0.5 after:bg-emerald-800' : 'hover:text-emerald-800'}`}
            >
              Galerie
            </a>
            <a 
              href="#contact" 
              onClick={(e) => navigateTo('contact', e)}
              className={`transition-colors pb-1 relative cursor-pointer ${activePage === 'contact' ? 'text-emerald-800 font-bold after:absolute after:bottom-0 after:left-0 after:w-full after:h-0.5 after:bg-emerald-800' : 'hover:text-emerald-800'}`}
            >
              Contact
            </a>
          </nav>

          {/* Actions & Bouton Burger Mobile */}
          <div className="flex items-center space-x-4">
            <a
              href="#formreg"
              onClick={(e) => navigateTo('formreg', e)}
              className="hidden sm:inline-block bg-gradient-to-r from-stone-900 to-emerald-800 hover:from-stone-800 hover:to-emerald-700 text-white text-xs font-bold px-6 py-2.5 rounded-full transition-all duration-300 shadow-md hover:shadow-lg cursor-pointer uppercase tracking-wider"
            >
              Rejoindre impact'Elle
            </a>

            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden text-stone-700 hover:text-emerald-800 focus:outline-none p-2"
              aria-label="Ouvrir le menu"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {isMobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>

        </div>

        {/* Menu Déroulant Mobile */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-white border-b border-stone-200 px-4 pt-2 pb-6 space-y-3 shadow-lg">
            <a 
              href="#home" 
              onClick={(e) => navigateTo('home', e)}
              className={`block px-3 py-2 rounded-md text-base font-semibold ${activePage === 'home' ? 'bg-emerald-50 text-emerald-800' : 'text-stone-600 hover:bg-stone-50'}`}
            >
              Accueil
            </a>
            <a 
              href="#qui-sommes-nous" 
              onClick={(e) => navigateTo('about', e)}
              className={`block px-3 py-2 rounded-md text-base font-semibold ${activePage === 'about' ? 'bg-emerald-50 text-emerald-800' : 'text-stone-600 hover:bg-stone-50'}`}
            >
              Qui sommes-nous
            </a>
            <a 
              href="#activites" 
              onClick={(e) => navigateTo('activities', e)}
              className={`block px-3 py-2 rounded-md text-base font-semibold ${activePage === 'activities' ? 'bg-emerald-50 text-emerald-800' : 'text-stone-600 hover:bg-stone-50'}`}
            >
              Nos activités
            </a>
            <a 
              href="#galerie" 
              onClick={(e) => navigateTo('gallery', e)}
              className={`block px-3 py-2 rounded-md text-base font-semibold ${activePage === 'gallery' ? 'bg-emerald-50 text-emerald-800' : 'text-stone-600 hover:bg-stone-50'}`}
            >
              Galerie
            </a>
            <a 
              href="#contact" 
              onClick={(e) => navigateTo('contact', e)}
              className={`block px-3 py-2 rounded-md text-base font-semibold ${activePage === 'contact' ? 'bg-emerald-50 text-emerald-800' : 'text-stone-600 hover:bg-stone-50'}`}
            >
              Contact
            </a>
            <div className="pt-2">
              <a
                href="#formreg"
                onClick={(e) => navigateTo('formreg', e)}
                className="block text-center bg-gradient-to-r from-stone-900 to-emerald-800 text-white text-xs font-bold px-6 py-3 rounded-xl uppercase tracking-wider shadow-md"
              >
                Rejoindre impact'Elle
              </a>
            </div>
          </div>
        )}
      </header>

      {/* CONTENU PRINCIPAL */}
      <main>
        {activePage === 'home' && <Hero navigateTo={navigateTo} latestActivities={publishedActivities} />}
        {activePage === 'about' && <About />}
        {activePage === 'activities' && <Activities activitiesList={publishedActivities} />}
        {activePage === 'gallery' && <Gallery activitiesList={publishedActivities} />}
        {activePage === 'contact' && (
          <Contact onNewMessage={(msg) => setMessagesList((prev) => [msg, ...prev])} />
        )}
        {activePage === 'formreg' && (
          <FormReg membersList={membersList} setMembersList={handleUpdateMembers} />
        )}
      </main>

     {/* FOOTER */}
      <footer className="bg-stone-900 text-stone-400 pt-12 pb-8 border-t border-stone-800 text-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-stone-800 text-left">
            
            {/* Identité */}
            <div className="md:col-span-2 space-y-3">
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 bg-gradient-to-tr from-emerald-700 to-emerald-900 text-white flex items-center justify-center font-black text-base rounded-xl shadow-sm">
                  I
                </div>
                <div>
                  <span className="text-lg font-black text-white tracking-tight block">
                    Impact'Elle
                  </span>
                  <span className="text-[10px] uppercase tracking-widest text-emerald-400 font-bold block">
                    Ensemble vers l'Égalité
                  </span>
                </div>
              </div>
              <p className="text-xs text-stone-400 max-w-md leading-relaxed">
                Mobilisation pour l'autonomisation économique, la formation pratique et le leadership durable des femmes.
              </p>
            </div>

            {/* Navigation */}
            <div className="space-y-2.5">
              <h3 className="text-xs font-black uppercase tracking-wider text-white">
                Navigation
              </h3>
              <ul className="space-y-2 text-xs">
                <li>
                  <a href="#home" onClick={(e) => navigateTo('home', e)} className="hover:text-emerald-400 hover:translate-x-1 inline-block transition-all cursor-pointer">
                    Accueil
                  </a>
                </li>
                <li>
                  <a href="#qui-sommes-nous" onClick={(e) => navigateTo('about', e)} className="hover:text-emerald-400 hover:translate-x-1 inline-block transition-all cursor-pointer">
                    Qui sommes-nous
                  </a>
                </li>
                <li>
                  <a href="#activites" onClick={(e) => navigateTo('activities', e)} className="hover:text-emerald-400 hover:translate-x-1 inline-block transition-all cursor-pointer">
                    Nos activités
                  </a>
                </li>
                <li>
                  <a href="#galerie" onClick={(e) => navigateTo('gallery', e)} className="hover:text-emerald-400 hover:translate-x-1 inline-block transition-all cursor-pointer">
                    Galerie
                  </a>
                </li>
              </ul>
            </div>

            {/* Liens utiles & Admin */}
            <div className="space-y-2.5">
              <h3 className="text-xs font-black uppercase tracking-wider text-white">
                Rejoindre & Accès
              </h3>
              <ul className="space-y-2 text-xs">
                <li>
                  <a href="#formreg" onClick={(e) => navigateTo('formreg', e)} className="text-emerald-400 hover:text-emerald-300 font-semibold hover:translate-x-1 inline-block transition-all cursor-pointer">
                    Rejoindre Impact'Elle &rarr;
                  </a>
                </li>
                <li>
                  <a href="#contact" onClick={(e) => navigateTo('contact', e)} className="hover:text-emerald-400 hover:translate-x-1 inline-block transition-all cursor-pointer">
                    Contact
                  </a>
                </li>
                <li className="pt-1">
                  <button 
                    onClick={(e) => navigateTo('admin', e)} 
                    className="text-xs text-stone-400 hover:text-emerald-400 transition-colors cursor-pointer bg-transparent border-none underline"
                  >
                    Espace Admin
                  </button>
                </li>
              </ul>
            </div>

          </div>

          <div className="pt-6 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-stone-500">
            <p>&copy; 2026 AllByMyself. Tous droits réservés.</p>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="text-stone-400 hover:text-emerald-400 transition-colors cursor-pointer"
            >
              Haut de page &uarr;
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
