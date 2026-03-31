/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence, Reorder } from 'motion/react';
import { 
  Globe, 
  Layout, 
  Search, 
  AppWindow, 
  Sparkles, 
  AlertCircle,
  Info,
  RotateCcw,
  CheckCircle2,
  X
} from 'lucide-react';

// --- Types ---

interface Concept {
  id: string;
  label: string;
  description: string;
  icon: React.ReactNode;
  correctOrder: number; // 0 is outermost (Internet), 4 is innermost (IA)
  color: string;
  lightColor: string;
}

const CONCEPTS: Concept[] = [
  {
    id: 'internet',
    label: 'Internet',
    correctOrder: 0,
    icon: <Globe className="w-5 h-5" />,
    color: '#3B82F6', // Blue
    lightColor: '#DBEAFE',
    description: "L'infrastructure physique mondiale : câbles sous-marins, satellites et serveurs. C'est le socle sur lequel tout le reste repose."
  },
  {
    id: 'navigateur',
    label: 'Navigateur',
    correctOrder: 1,
    icon: <Layout className="w-5 h-5" />,
    color: '#10B981', // Emerald
    lightColor: '#D1FAE5',
    description: "Le logiciel (Chrome, Firefox, Safari) qui permet d'accéder aux ressources d'Internet et de les afficher visuellement."
  },
  {
    id: 'moteur-recherche',
    label: 'Moteur de recherche',
    correctOrder: 2,
    icon: <Search className="w-5 h-5" />,
    color: '#8B5CF6', // Violet
    lightColor: '#EDE9FE',
    description: "Le point d'entrée du Web. C'est une application qui indexe des milliards de pages pour t'aider à trouver ce que tu cherches."
  },
  {
    id: 'application',
    label: 'Application Web',
    correctOrder: 3,
    icon: <AppWindow className="w-5 h-5" />,
    color: '#F59E0B', // Amber
    lightColor: '#FEF3C7',
    description: "Un service interactif spécifique (YouTube, Gmail, Instagram) que tu trouves sur le web pour accomplir une tâche."
  },
  {
    id: 'ia',
    label: 'Application IA',
    correctOrder: 4,
    icon: <Sparkles className="w-5 h-5" />,
    color: '#EC4899', // Pink
    lightColor: '#FCE7F3',
    description: "Une application web de nouvelle génération (ChatGPT, Gemini) capable de raisonner et de créer du contenu original."
  }
];

// --- Components ---

const CurvedText = ({ text, radius, color, id, reversed = false }: { text: string, radius: number, color: string, id: string, reversed?: boolean }) => {
  // Create a path for the text to follow (a semi-circle at the top)
  const d = reversed 
    ? `M ${-radius}, 0 A ${radius}, ${radius} 0 0, 0 ${radius}, 0`
    : `M ${-radius}, 0 A ${radius}, ${radius} 0 0, 1 ${radius}, 0`;
  
  return (
    <svg 
      width={radius * 2 + 100} 
      height={radius * 2 + 100} 
      viewBox={`${-radius - 50} ${-radius - 50} ${radius * 2 + 100} ${radius * 2 + 100}`} 
      className="absolute pointer-events-none overflow-visible"
    >
      <defs>
        <path id={id} d={d} />
      </defs>
      <text fill={color} className="text-[13px] font-black uppercase tracking-[0.5em] select-none drop-shadow-sm">
        <textPath xlinkHref={`#${id}`} startOffset="50%" textAnchor="middle">
          {text}
        </textPath>
      </text>
    </svg>
  );
};

export default function App() {
  // rings[0] is the outermost ring, rings[4] is the innermost
  const [rings, setRings] = useState<(string | null)[]>([null, null, null, null, null]);
  const [showCorrection, setShowCorrection] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [selectedConcept, setSelectedConcept] = useState<Concept | null>(null);
  const [draggedId, setDraggedId] = useState<string | null>(null);

  const availableConcepts = useMemo(() => {
    return CONCEPTS.filter(c => !rings.includes(c.id));
  }, [rings]);

  const handleDrop = (conceptId: string, ringIndex: number) => {
    const newRings = [...rings];
    // Remove from old position if any
    const oldIndex = newRings.indexOf(conceptId);
    if (oldIndex !== -1) newRings[oldIndex] = null;
    
    // Place in new position
    newRings[ringIndex] = conceptId;
    setRings(newRings);
    setShowCorrection(false);
  };

  const removeConcept = (index: number) => {
    const newRings = [...rings];
    newRings[index] = null;
    setRings(newRings);
    setShowCorrection(false);
  };

  const checkSolution = () => {
    const isCorrect = rings.every((id, index) => {
      const concept = CONCEPTS.find(c => c.id === id);
      return concept?.correctOrder === index;
    });

    if (isCorrect && rings.every(id => id !== null)) {
      setIsSuccess(true);
      setSelectedConcept(CONCEPTS[0]);
    } else {
      setShowCorrection(true);
    }
  };

  const [revealedIds, setRevealedIds] = useState<Set<string>>(new Set());

  const reset = () => {
    setRings([null, null, null, null, null]);
    setShowCorrection(false);
    setIsSuccess(false);
    setSelectedConcept(null);
    setRevealedIds(new Set());
  };

  const handleReveal = (concept: Concept) => {
    setRevealedIds(prev => new Set(prev).add(concept.id));
    setSelectedConcept(concept);
  };

  // --- Render Success State ---
  if (isSuccess) {
    return (
      <div className="flex h-screen bg-[#FDFCFB] text-[#1A1A1A] font-sans overflow-hidden">
        {/* Left Exploration Menu */}
        <motion.div 
          initial={{ x: -100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="w-[300px] border-r border-[#1A1A1A]/5 p-12 flex flex-col bg-white/50 backdrop-blur-xl z-50"
        >
          <div className="mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-100 text-green-700 text-[9px] font-bold uppercase tracking-widest mb-4">
              <CheckCircle2 className="w-3 h-3" /> Défi Réussi
            </div>
            <h2 className="text-3xl font-serif italic mb-2 tracking-tight">Exploration</h2>
            <p className="text-[10px] uppercase tracking-[0.2em] opacity-40">Clique pour révéler les couches</p>
          </div>

          <div className="space-y-3">
            {CONCEPTS.map((concept, idx) => {
              const isRevealed = revealedIds.has(concept.id);
              const isSelected = selectedConcept?.id === concept.id;
              return (
                <button
                  key={concept.id}
                  onClick={() => handleReveal(concept)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all group relative overflow-hidden
                    ${isRevealed ? 'border-[#1A1A1A]/10 bg-white shadow-sm' : 'border-dashed border-[#1A1A1A]/20 opacity-60 hover:opacity-100'}
                    ${isSelected ? 'ring-2 ring-offset-2 ring-[#1A1A1A]' : ''}
                  `}
                >
                  <div className="flex items-center gap-3 relative z-10">
                    <div 
                      className="p-2 rounded-lg transition-colors"
                      style={{ backgroundColor: isRevealed ? concept.color : '#F3F4F6', color: isRevealed ? 'white' : '#9CA3AF' }}
                    >
                      {concept.icon}
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest leading-none mb-1">Étape 0{idx + 1}</p>
                      <p className={`text-sm font-serif italic ${isRevealed ? 'text-[#1A1A1A]' : 'text-[#9CA3AF]'}`}>{concept.label}</p>
                    </div>
                  </div>
                  {isRevealed && (
                    <motion.div 
                      layoutId={`reveal-bg-${concept.id}`}
                      className="absolute inset-0 opacity-5"
                      style={{ backgroundColor: concept.color }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <button onClick={reset} className="mt-auto group flex items-center justify-center gap-3 px-8 py-3 border border-[#1A1A1A]/20 rounded-full text-[10px] font-bold uppercase tracking-widest hover:bg-[#1A1A1A] hover:text-white transition-all">
            <RotateCcw className="w-3 h-3 group-hover:rotate-180 transition-transform duration-500" />
            Recommencer
          </button>
        </motion.div>

        {/* Center Diagram */}
        <div className="flex-1 flex flex-col items-center justify-center p-8 relative bg-[#FDFCFB]">
          <div className="relative w-[600px] h-[600px] flex items-center justify-center">
            {/* Faint Target Rings Background */}
            {CONCEPTS.map((_, idx) => (
              <div 
                key={`bg-ring-${idx}`}
                className="absolute rounded-full border border-dashed border-[#1A1A1A]/5"
                style={{ width: 600 - idx * 100, height: 600 - idx * 100, zIndex: 0 }}
              />
            ))}
            
            {CONCEPTS.map((concept, idx) => {
              const size = 600 - idx * 100;
              const radius = size / 2 - 20;
              const isRevealed = revealedIds.has(concept.id);
              const isSelected = selectedConcept?.id === concept.id;
              
              return (
                <AnimatePresence key={concept.id}>
                  {isRevealed && (
                    <motion.button
                      initial={{ opacity: 0, scale: 0.5, rotate: -10 }}
                      animate={{ 
                        opacity: 1, 
                        scale: 1, 
                        rotate: 0,
                        backgroundColor: isSelected ? concept.color : concept.lightColor,
                      }}
                      exit={{ opacity: 0, scale: 0.5 }}
                      transition={{ type: "spring", damping: 20, stiffness: 100 }}
                      onClick={() => setSelectedConcept(concept)}
                      style={{ 
                        width: size, 
                        height: size, 
                        zIndex: idx + 1, // Smaller circles (higher idx) have higher z-index
                        borderColor: concept.color + '40'
                      }}
                      className={`absolute rounded-full border flex items-center justify-center transition-all duration-500
                        ${isSelected ? 'text-white shadow-2xl scale-105 ring-4 ring-white/20' : 'text-[#1A1A1A] hover:brightness-95'}
                      `}
                    >
                      <CurvedText 
                        id={`text-success-${concept.id}`}
                        text={concept.label}
                        radius={radius}
                        color={isSelected ? '#FFFFFF' : concept.color}
                      />
                      {idx === 4 && (
                        <div className="flex flex-col items-center gap-1">
                          {concept.icon}
                        </div>
                      )}
                    </motion.button>
                  )}
                </AnimatePresence>
              );
            })}
          </div>
        </div>

        {/* Right Sidebar */}
        <AnimatePresence mode="wait">
          {selectedConcept && (
            <motion.aside
              key={selectedConcept.id}
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="w-[450px] bg-white border-l border-[#1A1A1A]/5 p-16 flex flex-col shadow-[-20px_0_40px_rgba(0,0,0,0.02)] z-40"
            >
              <div className="mb-12">
                <span className="text-8xl font-serif italic opacity-5 leading-none select-none">0{selectedConcept.correctOrder + 1}</span>
              </div>
              
              <div className="flex items-center gap-4 mb-8">
                <div 
                  className="p-4 text-white rounded-2xl shadow-lg"
                  style={{ backgroundColor: selectedConcept.color }}
                >
                  {selectedConcept.icon}
                </div>
                <h2 className="text-4xl font-serif italic tracking-tight">{selectedConcept.label}</h2>
              </div>

              <div className="h-px bg-gradient-to-r from-[#1A1A1A]/20 to-transparent w-full mb-10" />

              <p className="text-xl leading-relaxed text-[#1A1A1A]/70 font-light italic mb-12">
                "{selectedConcept.description}"
              </p>

              <div className="mt-auto">
                <div className="p-6 bg-[#FDFCFB] rounded-2xl border border-[#1A1A1A]/5">
                  <p className="text-[10px] uppercase tracking-[0.2em] opacity-40 mb-4">Position dans l'ensemble</p>
                  <div className="flex gap-1.5">
                    {[0, 1, 2, 3, 4].map(i => (
                      <div 
                        key={i} 
                        className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${i === selectedConcept.correctOrder ? '' : 'bg-[#1A1A1A]/10'}`} 
                        style={{ backgroundColor: i === selectedConcept.correctOrder ? selectedConcept.color : undefined }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // --- Render Game State ---
  return (
    <div className="min-h-screen bg-[#E4E3E0] text-[#141414] font-sans flex flex-col items-center p-8 md:p-12 overflow-hidden">
      <header className="max-w-4xl w-full text-center mb-12">
        <h1 className="text-6xl md:text-8xl font-serif italic mb-4 tracking-tighter">L'Emboîtement</h1>
        <p className="text-xs uppercase tracking-[0.4em] opacity-40 max-w-lg mx-auto leading-relaxed">
          Glisse les cercles vers le centre. Ils s'adapteront à la taille de la zone.
        </p>
      </header>

      <div className="flex-1 w-full max-w-7xl grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-12 items-center">
        {/* Central Concentric Rings */}
        <div className="relative flex items-center justify-center h-[650px]">
          {[0, 1, 2, 3, 4].map((idx) => {
            const size = 600 - idx * 100;
            const placedId = rings[idx];
            const concept = CONCEPTS.find(c => c.id === placedId);
            const isWrong = showCorrection && placedId !== null && concept?.correctOrder !== idx;

            return (
              <div
                key={idx}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (draggedId) handleDrop(draggedId, idx);
                }}
                className={`absolute rounded-full border-2 border-dashed transition-all duration-500 flex items-center justify-center
                  ${placedId ? 'border-transparent shadow-inner' : 'border-[#141414]/10 bg-white/5'}
                  ${isWrong ? 'border-red-500/50 bg-red-50/50' : ''}
                `}
                style={{
                  ... (placedId && concept ? { backgroundColor: concept.lightColor } : {}),
                  width: size,
                  height: size,
                  zIndex: idx
                }}
              >
                {!placedId && (
                  <span className="text-[9px] font-mono opacity-10">ZONE 0{idx + 1}</span>
                )}
                
                {concept && (
                  <motion.div 
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className={`absolute inset-0 rounded-full flex items-center justify-center transition-all
                      ${isWrong ? 'bg-red-500/20 border-2 border-red-500' : 'border-2 shadow-xl'}
                    `}
                    style={{
                      ... (!isWrong ? { borderColor: concept.color + '40' } : {})
                    }}
                  >
                    <CurvedText 
                      id={`text-game-${concept.id}`}
                      text={concept.label}
                      radius={size / 2 - 20}
                      color={isWrong ? '#EF4444' : concept.color}
                    />
                    
                    <button 
                      onClick={(e) => { e.stopPropagation(); removeConcept(idx); }} 
                      className={`absolute bottom-6 p-1.5 rounded-full shadow-lg transition-transform hover:scale-110 z-50
                        ${isWrong ? 'bg-red-600 text-white' : 'bg-white text-[#141414]'}
                      `}
                    >
                      <X className="w-3 h-3" />
                    </button>

                    {idx === 4 && (
                      <div className="mt-4" style={{ color: concept.color }}>
                        {concept.icon}
                      </div>
                    )}
                  </motion.div>
                )}
              </div>
            );
          })}
        </div>

        {/* Draggable Concepts Sidebar */}
        <div className="space-y-8 bg-white/30 p-8 rounded-[40px] border border-[#141414]/5 backdrop-blur-sm">
          <div>
            <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-40 mb-8 text-center">Concepts à classer</h2>
            <div className="flex flex-wrap justify-center gap-6">
              {CONCEPTS.map((concept) => {
                const isPlaced = rings.includes(concept.id);
                return (
                  <div key={concept.id} className="relative">
                    <motion.div
                      draggable={!isPlaced}
                      onDragStart={() => setDraggedId(concept.id)}
                      onDragEnd={() => setDraggedId(null)}
                      whileHover={!isPlaced ? { scale: 1.1 } : {}}
                      whileTap={!isPlaced ? { scale: 0.9 } : {}}
                      style={{
                        backgroundColor: isPlaced ? '#E5E7EB' : concept.lightColor,
                        borderColor: isPlaced ? 'transparent' : concept.color
                      }}
                      className={`w-24 h-24 rounded-full flex flex-col items-center justify-center gap-2 border-2 transition-all cursor-grab active:cursor-grabbing
                        ${isPlaced 
                          ? 'opacity-20 grayscale' 
                          : 'shadow-lg hover:brightness-95'}
                      `}
                    >
                      <div className="p-2 bg-white/50 rounded-lg" style={{ color: concept.color }}>
                        {concept.icon}
                      </div>
                      <span className="text-[9px] font-bold uppercase tracking-tighter text-center px-2" style={{ color: concept.color }}>{concept.label}</span>
                    </motion.div>
                    {isPlaced && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <CheckCircle2 className="w-6 h-6 text-green-500 opacity-50" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-8 space-y-4">
            <button
              onClick={checkSolution}
              disabled={rings.some(id => id === null)}
              className={`w-full py-5 rounded-full text-[10px] font-bold uppercase tracking-[0.3em] transition-all
                ${rings.every(id => id !== null) 
                  ? 'bg-[#141414] text-white hover:shadow-2xl hover:-translate-y-1' 
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'}
              `}
            >
              Vérifier l'emboîtement
            </button>

            {showCorrection && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-center gap-3 p-5 bg-red-50 border border-red-100 rounded-3xl text-red-600 shadow-sm"
              >
                <AlertCircle className="w-5 h-5 shrink-0" />
                <p className="text-[10px] font-bold uppercase tracking-widest leading-relaxed">
                  Certains cercles ne sont pas à la bonne taille. Réessaie !
                </p>
              </motion.div>
            )}
          </div>

          <div className="p-6 bg-white/50 rounded-3xl border border-[#141414]/5">
            <div className="flex items-center gap-3 mb-3">
              <Info className="w-4 h-4 opacity-30" />
              <span className="text-[9px] font-bold uppercase tracking-widest opacity-40">Indice</span>
            </div>
            <p className="text-[11px] italic leading-relaxed opacity-50">
              "Plus le concept est général (comme Internet), plus son cercle doit être grand et extérieur."
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
