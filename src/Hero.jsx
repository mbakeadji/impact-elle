import React, { useState, useEffect } from 'react';

// Imports des images locales pour le Hero
import heroImg1 from './assets/1957241.jpg';
import heroImg2 from './assets/1957242.jpg';
import heroImg3 from './assets/1957243.jpg';
import heroImg4 from './assets/1957245.jpg';

export default function Hero({ navigateTo, latestActivities = [] }) {
  // Données des diapos du slider Hero
  const slides = [
    {
      image: heroImg1,
      tag: "Vision & Collaboration",
      title: "Fédérer les femmes, révéler le potentiel.",
      description: "Issue du GIE Women'incub, Impact'Elle est une association fédératrice dédiée au leadership et au développement économique des femmes, particulièrement en milieu rural."
    },
    {
      image: heroImg2,
      tag: "Incubateur ACC'ELLE-R",
      title: "De l'idée au MVP avec un suivi sur mesure.",
      description: "Mentorat individuel, ateliers collectifs, accès à des experts et appui à la structuration dans l'agriculture, ses dérivés et la mode (cosmétiques naturels)."
    },
    {
      image: heroImg3,
      tag: "Hubs Communautaires",
      title: "Innovation, Fab-Lab et boutiques solidaires.",
      description: "Déployés en partenariat avec les mairies et les ARD pour rapprocher formation, transformation locale et commercialisation des territoires."
    },
    {
      image: heroImg4,
      tag: "Accès au Marché",
      title: "Concept stores et plateforme e-commerce.",
      description: "Valorisation des produits issus du réseau rural à travers des espaces d'exposition, de restauration locale et une commercialisation à grande échelle."
    }
  ];

  // Données de secours uniquement si aucune activité n'est encore enregistrée
  const defaultNewsActivities = [
    {
      id: 1,
      image: heroImg1,
      category: "ACC'ELLE-R",
      date: "20 Août 2026",
      title: "Atelier d'incubation et de structuration",
      description: "Accompagnement pratique sur la gestion d'entreprise, le marketing et la formalisation des projets portés par des femmes."
    },
    {
      id: 2,
      image: heroImg2,
      category: "Fab-Lab",
      date: "14 Août 2026",
      title: "Transformation locale et valeur ajoutée",
      description: "Sessions techniques axées sur la transformation des matières premières locales (céréales, fruits, légumes et cosmétiques naturels)."
    },
    {
      id: 3,
      image: heroImg3,
      category: "Hubs & Forums",
      date: "05 Août 2026",
      title: "Concertation territoriale et partenariats",
      description: "Échanges avec les mairies, ARD et acteurs locaux pour renforcer le maillage des hubs communautaires et l'accès aux marchés."
    }
  ];

  // Piliers d'action
  const pillars = [
    {
      num: "01",
      title: "Incubation & Accélération ACC'ELLE-R",
      description: "Accompagnement de l'idée au MVP puis passage à l'échelle : mentorat, ateliers collectifs, accès à des experts, réseautage et appui à la recherche de financement."
    },
    {
      num: "02",
      title: "Hubs Communautaires & Fab-Labs",
      description: "Espaces de proximité en partenariat avec les mairies et ARD réunissant un hub d'innovation, un fab-lab de transformation et une boutique solidaire."
    },
    {
      num: "03",
      title: "Accès au Marché & Concept Stores",
      description: "Agrégation et écoulement des productions locales via une plateforme e-commerce, des boutiques solidaires et des concept stores avec restauration."
    }
  ];

  // Parcours en 3 étapes
  const steps = [
    {
      step: "Étape 1",
      title: "Adhésion & Diagnostic",
      description: "Rejoignez le réseau via le formulaire d'adhésion et précisez votre profil (porteuse de projet, cheffe d'entreprise ou en recherche d'emploi) et votre domaine."
    },
    {
      step: "Étape 2",
      title: "Incubation, Fab-Lab & Formation",
      description: "Participez aux parcours d'incubation, aux cohortes du hub d'innovation ou du fab-lab et aux ateliers de gestion, transformation et leadership."
    },
    {
      step: "Étape 3",
      title: "Structuration & Débouchés",
      description: "Bénéficiez d'un appui à la formalisation, aux financements et à la commercialisation via les boutiques solidaires, concept stores et e-commerce."
    }
  ];

  // Questions fréquentes
  const faqs = [
    {
      question: "Comment rejoindre le réseau Impact'Elle ?",
      answer: "Cliquez simplement sur « Rejoindre Impact'Elle » pour remplir le formulaire d'adhésion (nom, prénom, adresse, numéro et domaine d'activité). Votre demande est enregistrée dans notre espace de gestion."
    },
    {
      question: "À qui s'adressent les programmes d'Impact'Elle ?",
      answer: "Nos actions s'adressent aux porteuses de projets (idéation ou lancement), aux cheffes d'entreprise souhaitant se structurer et passer à l'échelle, ainsi qu'aux femmes et filles en recherche de formation ou d'emploi."
    },
    {
      question: "Comment proposer un partenariat ou contacter l'équipe ?",
      answer: "Vous pouvez utiliser la page Contact pour transmettre vos propositions de partenariat institutionnel (mairies, ARD, organisations), d'investissement ou d'accompagnement."
    }
  ];

  // Témoignages initiaux de secours
  const initialTestimonials = [
    {
      id: 1,
      quote: "L'accompagnement sur la gestion et la structuration m'a aidée à clarifier mon modèle économique et à mieux organiser mon activité.",
      author: "Awa N.",
      role: "Entrepreneure • Dakar"
    },
    {
      id: 2,
      quote: "Rejoindre Impact'Elle m'a permis d'échanger avec d'autres femmes engagées et de renforcer ma confiance dans le leadership local.",
      author: "Khady D.",
      role: "Membre active • Touba"
    },
    {
      id: 3,
      quote: "La mise en relation et les ateliers pratiques ont ouvert de nouvelles perspectives pour valoriser nos productions locales.",
      author: "Mariama S.",
      role: "Porteuse de projet • Thiès"
    }
  ];

  const [currentSlide, setCurrentSlide] = useState(0);
  const [currentActivityPage, setCurrentActivityPage] = useState(1);
  const itemsPerPage = 10;

  // États pour les témoignages et le formulaire d'ajout
  const [testimonials, setTestimonials] = useState(() => {
    try {
      const saved = localStorage.getItem('impactelle_testimonials');
      return saved ? JSON.parse(saved) : initialTestimonials;
    } catch {
      return initialTestimonials;
    }
  });
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [isTestimonialPaused, setIsTestimonialPaused] = useState(false);
  const [showTestimonialForm, setShowTestimonialForm] = useState(false);
  const [testimonialSubmitted, setTestimonialSubmitted] = useState(false);
  const [newTestimonial, setNewTestimonial] = useState({
    author: '',
    role: '',
    quote: ''
  });
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  useEffect(() => {
    try {
      localStorage.setItem('impactelle_testimonials', JSON.stringify(testimonials));
    } catch (err) {
      console.warn('Erreur sauvegarde témoignages :', err);
    }
  }, [testimonials]);

  // Défilement automatique des témoignages toutes les 5 secondes
  useEffect(() => {
    if (testimonials.length <= 1 || isTestimonialPaused || showTestimonialForm) return;
    const timer = setInterval(() => {
      setActiveTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [testimonials.length, isTestimonialPaused, showTestimonialForm]);

  const nextTestimonial = () => {
    setActiveTestimonial((prev) => (prev + 1) % testimonials.length);
  };

  const prevTestimonial = () => {
    setActiveTestimonial((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  const handleAddTestimonial = (e) => {
    e.preventDefault();
    if (!newTestimonial.author.trim() || !newTestimonial.quote.trim()) return;

    const entry = {
      id: Date.now(),
      author: newTestimonial.author.trim(),
      role: newTestimonial.role.trim() || "Membre Impact'Elle",
      quote: newTestimonial.quote.trim()
    };

    setTestimonials((prev) => [entry, ...prev]);
    setActiveTestimonial(0);
    setNewTestimonial({ author: '', role: '', quote: '' });
    setTestimonialSubmitted(true);
    setShowTestimonialForm(false);
  };

  const displayedActivities = latestActivities.length > 0 ? latestActivities : defaultNewsActivities;
  const totalActivityPages = Math.max(1, Math.ceil(displayedActivities.length / itemsPerPage));
  const safePage = Math.min(currentActivityPage, totalActivityPages);
  const startIndex = (safePage - 1) * itemsPerPage;
  const paginatedActivities = displayedActivities.slice(startIndex, startIndex + itemsPerPage);

  // Rotation automatique toutes les 5 secondes pour le slider
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % slides.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);

  const safeTestimonialIndex = testimonials.length > 0 ? Math.min(activeTestimonial, testimonials.length - 1) : 0;
  const currentQuote = testimonials[safeTestimonialIndex];

  return (
    <>
      {/* Hero Slider Compact (tout visible dès l'ouverture) */}
      <section className="bg-gradient-to-br from-white via-stone-50 to-emerald-50/30 pt-4 pb-8 lg:pt-6 lg:pb-10 border-b border-stone-200 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            
            <div className="lg:col-span-6 z-10">
              <span className="bg-gradient-to-r from-emerald-800 to-stone-900 text-white font-black text-[11px] px-3 py-1 rounded-full uppercase tracking-wider inline-block mb-2.5 shadow-sm">
                {slides[currentSlide].tag}
              </span>

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-stone-900 leading-tight mb-3 tracking-tight min-h-[72px] lg:min-h-[88px] flex items-center">
                {slides[currentSlide].title}
              </h1>

              <p className="text-stone-600 text-sm sm:text-base leading-relaxed mb-5 min-h-[48px]">
                {slides[currentSlide].description}
              </p>

              <div className="flex flex-col sm:flex-row gap-3 mb-4">
                <a
                  href="#qui-sommes-nous"
                  onClick={(e) => navigateTo('about', e)}
                  className="bg-gradient-to-r from-stone-900 to-emerald-800 hover:from-stone-800 hover:to-emerald-700 text-white font-bold px-6 py-2.5 rounded-full text-xs sm:text-sm text-center transition-all shadow-md shadow-stone-900/15 hover:-translate-y-0.5 cursor-pointer"
                >
                  Découvrir notre vision
                </a>
                <a
                  href="#activites"
                  onClick={(e) => navigateTo('activities', e)}
                  className="bg-white hover:bg-emerald-50/50 text-emerald-900 border-2 border-emerald-800/20 font-bold px-6 py-2.5 rounded-full text-xs sm:text-sm text-center transition-all shadow-sm cursor-pointer"
                >
                  Voir nos activités
                </a>
              </div>

              <div className="flex items-center space-x-4 pt-1">
                <div className="flex space-x-2">
                  {slides.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCurrentSlide(idx)}
                      className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                        idx === currentSlide
                          ? 'w-7 bg-emerald-800'
                          : 'w-2 bg-stone-300 hover:bg-stone-400'
                      }`}
                      aria-label={`Aller à la diapositive ${idx + 1}`}
                    />
                  ))}
                </div>

                <div className="flex space-x-2">
                  <button
                    onClick={prevSlide}
                    className="w-8 h-8 rounded-full bg-white border border-stone-200 text-stone-700 hover:bg-emerald-800 hover:text-white flex items-center justify-center text-xs transition-colors shadow-sm cursor-pointer"
                    aria-label="Précédent"
                  >
                    &#10094;
                  </button>
                  <button
                    onClick={nextSlide}
                    className="w-8 h-8 rounded-full bg-white border border-stone-200 text-stone-700 hover:bg-emerald-800 hover:text-white flex items-center justify-center text-xs transition-colors shadow-sm cursor-pointer"
                    aria-label="Suivant"
                  >
                    &#10095;
                  </button>
                </div>
              </div>

            </div>

            <div className="lg:col-span-6">
              <div className="relative rounded-3xl overflow-hidden shadow-xl border-4 border-white bg-stone-100 h-[310px] sm:h-[370px] lg:h-[400px]">
                {slides.map((slide, index) => (
                  <img
                    key={index}
                    src={slide.image}
                    alt={slide.title}
                    className={`w-full h-full object-cover object-[50%_25%] transition-all duration-700 ease-in-out ${
                      index === currentSlide ? 'block opacity-100 z-10' : 'hidden opacity-0 z-0'
                    }`}
                  />
                ))}
                <div className="absolute inset-0 bg-gradient-to-t from-black/15 via-transparent to-transparent pointer-events-none z-20"></div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Ruban Statistique */}
      <section className="relative z-20 -mt-5 max-w-6xl mx-auto px-4">
        <div className="bg-white rounded-2xl shadow-xl border border-stone-200 p-6 grid grid-cols-2 md:grid-cols-4 gap-6 divide-y-0 md:divide-x divide-stone-100 text-center">
          <div className="p-2">
            <span className="block text-3xl sm:text-4xl font-black bg-gradient-to-r from-stone-900 to-emerald-800 bg-clip-text text-transparent">+7 000</span>
            <span className="text-xs font-bold text-stone-500 uppercase tracking-wider mt-1.5 block">Bénéficiaires (2025)</span>
          </div>
          <div className="p-2">
            <span className="block text-3xl sm:text-4xl font-black bg-gradient-to-r from-stone-900 to-emerald-800 bg-clip-text text-transparent">45</span>
            <span className="text-xs font-bold text-stone-500 uppercase tracking-wider mt-1.5 block">Hubs visés</span>
          </div>
          <div className="p-2">
            <span className="block text-3xl sm:text-4xl font-black bg-gradient-to-r from-stone-900 to-emerald-800 bg-clip-text text-transparent">100/an</span>
            <span className="text-xs font-bold text-stone-500 uppercase tracking-wider mt-1.5 block">Par hub (objectif)</span>
          </div>
          <div className="p-2">
            <span className="block text-3xl sm:text-4xl font-black bg-gradient-to-r from-stone-900 to-emerald-800 bg-clip-text text-transparent">03</span>
            <span className="text-xs font-bold text-stone-500 uppercase tracking-wider mt-1.5 block">Piliers de hub</span>
          </div>
        </div>
      </section>

      {/* Aperçu des Dernières Activités (Compactes, ligne de 5, 10 par page) */}
      <section className="py-10 sm:py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 overflow-x-hidden">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 sm:mb-8 border-b border-stone-200 pb-4 gap-2">
          <div>
            <span className="text-xs font-black uppercase tracking-widest text-emerald-800">Actualités de terrain</span>
            <h2 className="text-2xl sm:text-3xl font-black text-stone-900 mt-1">Nos dernières activités</h2>
          </div>
          <button
            type="button"
            onClick={(e) => navigateTo('activities', e)}
            className="text-emerald-800 font-bold text-sm hover:text-emerald-900 transition-colors flex items-center gap-1 cursor-pointer self-start sm:self-auto"
          >
            Voir toutes les actualités &rarr;
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 w-full">
          {paginatedActivities.map((item) => (
            <article
              key={item.id}
              onClick={(e) => navigateTo('activities', e)}
              className="w-full min-w-0 bg-white rounded-xl overflow-hidden border border-stone-200/80 shadow-xs hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5 flex flex-col justify-between group cursor-pointer"
            >
              <div className="min-w-0">
                <div className="h-36 sm:h-32 overflow-hidden relative bg-stone-100">
                  <img
                    src={item.image || heroImg1}
                    alt={item.title}
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute top-2 left-2 bg-white/90 backdrop-blur-xs text-emerald-900 text-[10px] font-black px-2 py-0.5 rounded-full shadow-2xs z-10 truncate max-w-[85%]">
                    {item.category || "Activité"}
                  </span>
                </div>
                <div className="p-3.5 min-w-0">
                  <span className="text-[11px] font-bold text-emerald-700 block mb-1">
                    {item.date || "Récemment"}
                  </span>
                  <h3 className="text-sm font-bold text-stone-900 mb-1.5 group-hover:text-emerald-800 transition-colors line-clamp-2 leading-snug break-words break-all">
                    {item.title}
                  </h3>
                  <p className="text-stone-600 text-xs leading-relaxed line-clamp-2 break-words break-all">
                    {item.description}
                  </p>
                </div>
              </div>
              <div className="px-3.5 pb-3 pt-1">
                <span className="text-emerald-800 font-bold text-xs inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                  Voir l'activité &rarr;
                </span>
              </div>
            </article>
          ))}
        </div>

        {/* Pagination (10 éléments par page) */}
        {totalActivityPages > 1 && (
          <div className="mt-8 flex flex-wrap justify-center items-center gap-2">
            <button
              type="button"
              onClick={() => setCurrentActivityPage((prev) => Math.max(prev - 1, 1))}
              disabled={safePage === 1}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                safePage === 1
                  ? 'bg-stone-100 text-stone-400 border-stone-200 cursor-not-allowed'
                  : 'bg-white text-stone-700 border-stone-300 hover:bg-emerald-800 hover:text-white cursor-pointer'
              }`}
            >
              &larr; Préc.
            </button>

            {Array.from({ length: totalActivityPages }, (_, i) => i + 1).map((pageNum) => (
              <button
                key={pageNum}
                type="button"
                onClick={() => setCurrentActivityPage(pageNum)}
                className={`w-8 h-8 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  safePage === pageNum
                    ? 'bg-emerald-800 text-white shadow-xs'
                    : 'bg-white text-stone-700 border border-stone-300 hover:bg-stone-100'
                }`}
              >
                {pageNum}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setCurrentActivityPage((prev) => Math.min(prev + 1, totalActivityPages))}
              disabled={safePage === totalActivityPages}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                safePage === totalActivityPages
                  ? 'bg-stone-100 text-stone-400 border-stone-200 cursor-not-allowed'
                  : 'bg-white text-stone-700 border-stone-300 hover:bg-emerald-800 hover:text-white cursor-pointer'
              }`}
            >
              Suiv. &rarr;
            </button>
          </div>
        )}
      </section>
      
      {/* Piliers d'Action */}
      <section className="py-12 bg-white border-y border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <span className="text-xs font-black uppercase tracking-widest text-emerald-800">Notre démarche</span>
            <h2 className="text-2xl sm:text-3xl font-black text-stone-900 mt-1">Nos piliers d'action</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {pillars.map((pillar) => (
              <div
                key={pillar.num}
                className="bg-stone-50/70 rounded-2xl p-6 border border-stone-200/80 hover:border-emerald-800/40 hover:shadow-md transition-all duration-200"
              >
                <span className="text-xs font-black text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-md inline-block mb-3">
                  {pillar.num}
                </span>
                <h3 className="text-lg font-bold text-stone-900 mb-2">{pillar.title}</h3>
                <p className="text-sm text-stone-600 leading-relaxed">{pillar.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Comment ça marche */}
      <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <span className="text-xs font-black uppercase tracking-widest text-emerald-800">Accompagnement</span>
          <h2 className="text-2xl sm:text-3xl font-black text-stone-900 mt-1">Comment ça marche</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {steps.map((item) => (
            <div
              key={item.step}
              className="bg-white rounded-2xl p-6 border border-stone-200 shadow-xs hover:shadow-md transition-all duration-200"
            >
              <span className="text-xs font-black uppercase tracking-wider text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full inline-block mb-3">
                {item.step}
              </span>
              <h3 className="text-lg font-bold text-stone-900 mb-2">{item.title}</h3>
              <p className="text-sm text-stone-600 leading-relaxed">{item.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Témoignages + Formulaire Utilisateur (Défilement automatique) */}
      <section className="py-12 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          onMouseEnter={() => setIsTestimonialPaused(true)}
          onMouseLeave={() => setIsTestimonialPaused(false)}
          className="bg-white rounded-3xl border border-stone-200 shadow-sm p-8 sm:p-10"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <span className="text-xs font-black uppercase tracking-widest text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full self-start">
              Paroles de terrain
            </span>
            <button
              type="button"
              onClick={() => {
                setShowTestimonialForm((prev) => !prev);
                setTestimonialSubmitted(false);
              }}
              className="text-xs font-bold uppercase tracking-wider text-emerald-800 hover:text-emerald-900 bg-emerald-50 hover:bg-emerald-100 px-4 py-2 rounded-xl transition-colors cursor-pointer self-start sm:self-auto"
            >
              {showTestimonialForm ? 'Fermer le formulaire' : '+ Partager un témoignage'}
            </button>
          </div>

          {testimonialSubmitted && (
            <div className="mb-6 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold text-center">
              Merci ! Votre témoignage a bien été ajouté et affiché ci-dessous.
            </div>
          )}

          {showTestimonialForm && (
            <form onSubmit={handleAddTestimonial} className="mb-8 bg-stone-50/80 border border-stone-200 rounded-2xl p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                    Nom / Prénom *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Aminata S."
                    value={newTestimonial.author}
                    onChange={(e) => setNewTestimonial({ ...newTestimonial, author: e.target.value })}
                    className="w-full bg-white border border-stone-200 rounded-xl px-3.5 py-2.5 text-sm text-stone-900 focus:outline-none focus:border-emerald-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                    Activité / Localité
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: Entrepreneure • Dakar"
                    value={newTestimonial.role}
                    onChange={(e) => setNewTestimonial({ ...newTestimonial, role: e.target.value })}
                    className="w-full bg-white border border-stone-200 rounded-xl px-3.5 py-2.5 text-sm text-stone-900 focus:outline-none focus:border-emerald-800"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                  Votre témoignage *
                </label>
                <textarea
                  rows="3"
                  required
                  placeholder="Partagez votre expérience avec Impact'Elle..."
                  value={newTestimonial.quote}
                  onChange={(e) => setNewTestimonial({ ...newTestimonial, quote: e.target.value })}
                  className="w-full bg-white border border-stone-200 rounded-xl px-3.5 py-2.5 text-sm text-stone-900 focus:outline-none focus:border-emerald-800"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowTestimonialForm(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-stone-600 hover:bg-stone-200/60 transition-colors cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider bg-emerald-800 hover:bg-emerald-700 text-white transition-colors cursor-pointer"
                >
                  Publier mon témoignage
                </button>
              </div>
            </form>
          )}

          {currentQuote && (
            <div className="text-center transition-all duration-500">
              <blockquote className="text-lg sm:text-xl font-semibold text-stone-800 max-w-3xl mx-auto leading-relaxed mb-5 min-h-[72px] flex items-center justify-center">
                « {currentQuote.quote} »
              </blockquote>

              <div className="text-sm font-bold text-stone-900">
                {currentQuote.author}
              </div>
              <div className="text-xs text-emerald-700 font-semibold mt-0.5 mb-6">
                {currentQuote.role}
              </div>

              <div className="flex justify-center items-center gap-3">
                {testimonials.length > 1 && (
                  <button
                    type="button"
                    onClick={prevTestimonial}
                    className="w-8 h-8 rounded-full bg-stone-100 hover:bg-emerald-800 text-stone-700 hover:text-white flex items-center justify-center text-xs transition-colors cursor-pointer"
                    aria-label="Témoignage précédent"
                  >
                    &#10094;
                  </button>
                )}

                <div className="flex justify-center gap-2">
                  {testimonials.map((t, idx) => (
                    <button
                      key={t.id || t.author}
                      type="button"
                      onClick={() => setActiveTestimonial(idx)}
                      className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                        idx === safeTestimonialIndex
                          ? 'w-7 bg-emerald-800'
                          : 'w-2.5 bg-stone-300 hover:bg-stone-400'
                      }`}
                      aria-label={`Témoignage ${idx + 1}`}
                    />
                  ))}
                </div>

                {testimonials.length > 1 && (
                  <button
                    type="button"
                    onClick={nextTestimonial}
                    className="w-8 h-8 rounded-full bg-stone-100 hover:bg-emerald-800 text-stone-700 hover:text-white flex items-center justify-center text-xs transition-colors cursor-pointer"
                    aria-label="Témoignage suivant"
                  >
                    &#10095;
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Questions Fréquentes (FAQ) */}
      <section className="py-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <span className="text-xs font-black uppercase tracking-widest text-emerald-800">Infos pratiques</span>
          <h2 className="text-2xl sm:text-3xl font-black text-stone-900 mt-1">Questions fréquentes</h2>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div
                key={faq.question}
                className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-2xs"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-bold text-sm text-stone-900 hover:text-emerald-800 transition-colors cursor-pointer"
                >
                  <span>{faq.question}</span>
                  <span className="text-emerald-800 font-black text-base shrink-0">
                    {isOpen ? '−' : '+'}
                  </span>
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-xs sm:text-sm text-stone-600 leading-relaxed border-t border-stone-100 pt-3">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Appel à l'Action */}
      <section className="pb-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-stone-900 via-emerald-900 to-stone-900 rounded-3xl p-8 sm:p-10 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-lg">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              Prête à faire partie de la dynamique Impact'Elle ?
            </h2>
            <p className="text-stone-200 text-sm sm:text-base mt-2 leading-relaxed">
              Rejoignez notre réseau de femmes engagées ou contactez notre équipe pour accompagner nos prochaines initiatives.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <a
              href="#formreg"
              onClick={(e) => navigateTo('formreg', e)}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-6 py-3.5 rounded-xl text-xs uppercase tracking-wider text-center transition-colors cursor-pointer"
            >
              Rejoindre Impact'Elle &rarr;
            </a>
            <a
              href="#contact"
              onClick={(e) => navigateTo('contact', e)}
              className="bg-white/10 hover:bg-white/20 text-white border border-white/25 font-bold px-6 py-3.5 rounded-xl text-xs uppercase tracking-wider text-center transition-colors cursor-pointer"
            >
              Nous contacter
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
```[cite: 15, 21, 22, 23, 24, 25, 26, 27, 34]
