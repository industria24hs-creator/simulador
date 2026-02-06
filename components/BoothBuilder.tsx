
import React, { useState, useMemo, useEffect } from 'react';
import { 
  X, CheckCircle, ArrowLeft, Wand2, Download, Box, Scale, 
  Sparkles, Loader2, GripVertical, Save, Trash2, FolderOpen, Settings
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { BoothTemplate, ModuleDef, SavedDesign } from '../types';

// --- HTML/IMAGE RENDERING COMPONENT (Replaces SVG) ---
export const ModuleRender = ({ moduleDef, isSelected, isAccessory, scale = 1 }: { moduleDef?: ModuleDef; isSelected?: boolean; isAccessory?: boolean; scale?: number }) => {
  if (!moduleDef) return null;
  const { width_mm, height_mm, imageUrl, code, shape } = moduleDef;
  
  // Base scale: 10mm = 1px (consistent with previous logic)
  const w = (width_mm / 10) * scale;
  const h = (height_mm / 10) * scale;

  // Simple CSS shape styling fallback
  const getBorderRadius = () => {
     if (imageUrl) return '0';
     switch (shape) {
         case 'arch': return `${w/2}px ${w/2}px 0 0`;
         case 'curve': return `0 0 ${w/4}px ${w/4}px`; // Just a slight visual cue
         case 'counter_oval': return '50%';
         case 'counter_rect': return '4px';
         default: return isAccessory ? '8px' : '2px';
     }
  };

  return (
    <div 
      className={`relative flex-shrink-0 flex items-end justify-center overflow-hidden transition-all duration-300 ${isSelected ? 'ring-2 ring-[#C026D3] shadow-[0_0_15px_rgba(192,38,211,0.5)]' : ''}`}
      style={{ 
        width: `${w}px`, 
        height: `${h}px`,
        backgroundColor: imageUrl ? 'transparent' : (isAccessory ? '#1e293b' : '#334155'),
        borderRadius: getBorderRadius(),
        border: imageUrl ? 'none' : '1px solid #475569',
        boxShadow: isSelected ? undefined : '0 4px 6px rgba(0,0,0,0.3)'
      }}
    >
       {imageUrl ? (
        <img 
          src={imageUrl} 
          alt={code} 
          className="w-full h-full object-contain pointer-events-none select-none"
          onError={(e) => { 
              e.currentTarget.style.display = 'none'; 
              // Fallback to text if image fails
              const parent = e.currentTarget.parentElement;
              if (parent) {
                  parent.style.backgroundColor = '#334155';
                  parent.style.border = '1px solid #475569';
              }
          }}
        />
       ) : (
        <div className="w-full h-full flex items-center justify-center opacity-50">
            <span className="text-[10px] text-white font-mono -rotate-90 whitespace-nowrap select-none">{code}</span>
        </div>
       )}
       
       {/* Dimensions Label (Only on large views and if no image) */}
       {!imageUrl && scale > 0.5 && (
         <div className="absolute bottom-1 w-full text-center">
              <span className="text-[8px] text-slate-500 bg-black/50 px-1 rounded">{width_mm}mm</span>
         </div>
       )}
    </div>
  )
}

interface SmartSimulatorProps {
  onClose: () => void;
  initialLayout?: string[];
  modulesMap: Record<string, ModuleDef>; // Inject modules from DB
  availableBooths: BoothTemplate[]; // Inject booths from DB
}

export const SmartSimulator: React.FC<SmartSimulatorProps> = ({ onClose, initialLayout, modulesMap, availableBooths }) => {
  const [wallLayout, setWallLayout] = useState<string[]>([]);
  const [accessoryLayout, setAccessoryLayout] = useState<string[]>([]);
  const [draggedModule, setDraggedModule] = useState<string | null>(null);
  
  // AI Config State
  const [imageSize, setImageSize] = useState<'1K' | '2K' | '4K'>('1K');

  // Saving System State
  const [savedDesigns, setSavedDesigns] = useState<SavedDesign[]>([]);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [designName, setDesignName] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('smart_booth_saves');
    if (saved) {
      try {
        setSavedDesigns(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse saved designs", e);
      }
    }
  }, []);

  useEffect(() => {
    if (initialLayout && initialLayout.length > 0) {
       // Filter based on the injected modulesMap
       const walls = initialLayout.filter(c => modulesMap[c]?.serie !== 'Acc');
       const accs = initialLayout.filter(c => modulesMap[c]?.serie === 'Acc');
       setWallLayout(walls);
       setAccessoryLayout(accs);
    }
  }, [initialLayout, modulesMap]);

  const [expandedSeries, setExpandedSeries] = useState<string[]>(['Wall', 'A', 'B', 'C', 'D', 'Rack', 'Banner', 'Acc']);
  const [activeTab, setActiveTab] = useState<'modules' | 'ai' | 'saved'>('modules');
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiImage, setAiImage] = useState<string | null>(null);

  // --- SAVE & LOAD HANDLERS ---
  const handleSaveDesign = () => {
    if (!designName.trim()) return;
    
    const newDesign: SavedDesign = {
      id: Date.now().toString(),
      name: designName.trim(),
      layout: [...wallLayout],
      accessories: [...accessoryLayout],
      createdAt: Date.now()
    };

    const updatedDesigns = [newDesign, ...savedDesigns];
    setSavedDesigns(updatedDesigns);
    localStorage.setItem('smart_booth_saves', JSON.stringify(updatedDesigns));
    
    setDesignName('');
    setShowSaveModal(false);
    setActiveTab('saved'); 
  };

  const handleDeleteDesign = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updatedDesigns = savedDesigns.filter(d => d.id !== id);
    setSavedDesigns(updatedDesigns);
    localStorage.setItem('smart_booth_saves', JSON.stringify(updatedDesigns));
  };

  const handleLoadDesign = (design: SavedDesign) => {
    if (window.confirm(`Carregar o design "${design.name}"? O layout atual será substituído.`)) {
      setWallLayout([...design.layout]);
      setAccessoryLayout([...design.accessories]);
      setAiImage(null); 
    }
  };

  const handleClearAll = () => {
    if (wallLayout.length === 0 && accessoryLayout.length === 0) return;
    if (window.confirm("Tem certeza que deseja limpar toda a área de montagem?")) {
      setWallLayout([]);
      setAccessoryLayout([]);
      setAiImage(null);
    }
  };

  // --- DRAG AND DROP HANDLERS ---
  const handleDragStart = (e: React.DragEvent, code: string) => {
    e.dataTransfer.setData("moduleCode", code);
    setDraggedModule(code);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault(); 
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const code = e.dataTransfer.getData("moduleCode");
    if (code) {
      addToScene(code);
    }
    setDraggedModule(null);
  };

  const addToScene = (code: string) => {
    const m = modulesMap[code];
    if (!m) return;
    if (m.serie === 'Acc') {
      setAccessoryLayout(prev => [...prev, code]);
    } else {
      setWallLayout(prev => [...prev, code]);
    }
  };

  const removeFromWall = (index: number) => {
    setWallLayout(prev => prev.filter((_, i) => i !== index));
  };

  const removeFromAccessories = (index: number) => {
    setAccessoryLayout(prev => prev.filter((_, i) => i !== index));
  };

  const matchedBooth = useMemo(() => {
    if (wallLayout.length === 0) return null;
    const wallStr = wallLayout.join("-");
    return availableBooths.find(b => b.modules.join("-") === wallStr);
  }, [wallLayout, availableBooths]);

  // Calculations
  const totalWidth = wallLayout.reduce((acc, code) => acc + (modulesMap[code]?.width_mm || 0), 0);
  const totalWeight = useMemo(() => {
    const wWalls = wallLayout.reduce((acc, code) => acc + (modulesMap[code]?.weight_kg || 0), 0);
    const wAccs = accessoryLayout.reduce((acc, code) => acc + (modulesMap[code]?.weight_kg || 0), 0);
    return (wWalls + wAccs).toFixed(1);
  }, [wallLayout, accessoryLayout, modulesMap]);

  const handleGenerateVisual = async () => {
    if (wallLayout.length === 0) return;

    // --- API Key Check for Gemini 3 Pro (Nano Banana Pro) ---
    // Users must select their own API key for high-quality image models.
    if (typeof window !== 'undefined' && (window as any).aistudio) {
        try {
            const hasKey = await (window as any).aistudio.hasSelectedApiKey();
            if (!hasKey) {
                await (window as any).aistudio.openSelectKey();
            }
        } catch (e) {
            console.error("API Key selection error:", e);
        }
    }

    setIsGenerating(true);
    setAiImage(null);

    try {
        const wallDesc = wallLayout.map(c => {
           const m = modulesMap[c];
           if (!m) return `- SKU ${c}: Unknown Module`;
           return `- SKU ${c}: ${m.description} (${m.shape}) - ${m.width_mm}x${m.height_mm}mm`;
        }).join('\n');

        const accDesc = accessoryLayout.map(c => {
            const m = modulesMap[c];
            if (!m) return `- ${c}: Unknown Accessory`;
            return `- ${c}: ${m.description}`;
        }).join('\n');

        let knowledgeContext = "";
        if (matchedBooth) {
           knowledgeContext = `
           IMPORTANT VISUAL REFERENCE: This layout matches the catalog item "${matchedBooth.title}".
           Visual Description: ${matchedBooth.description}.
           Please ensure the render faithfully represents this known configuration style.
           `;
        }

        const prompt = `
           Render a high-fidelity trade show booth visualization based on these engineering specs:
           
           ${knowledgeContext}

           --- BACKWALL STRUCTURE (Left to Right) ---
           ${wallDesc}
           
           --- FOREGROUND ELEMENTS (Placed on floor) ---
           ${accDesc}

           --- STYLE & ATMOSPHERE ---
           Context: Professional exhibition center, glossy white floor, studio lighting.
           Materials: Tension Fabric on Aluminum Tube Frames (SEG Fabric).
           View: Front perspective, slightly angled to show depth of 3D modules.
           Quality: Photorealistic, 8k resolution, architectural visualization.
        `;

        // Safe API Key Access
        const apiKey = typeof process !== 'undefined' && process.env ? process.env.API_KEY : '';
        if (!apiKey) {
           console.warn("API Key not found in process.env. The request might fail if not handled by the environment.");
        }
        
        // Create new instance
        const ai = new GoogleGenAI({ apiKey });
        
        // Use gemini-3-pro-image-preview for high-quality generation with size control
        const response = await ai.models.generateContent({
            model: 'gemini-3-pro-image-preview',
            contents: {
                parts: [{ text: prompt }]
            },
            config: {
                imageConfig: {
                    aspectRatio: '16:9',
                    imageSize: imageSize // 1K, 2K, or 4K
                }
            }
        });

        // Extract image from response parts
        if (response.candidates?.[0]?.content?.parts) {
            for (const part of response.candidates[0].content.parts) {
                if (part.inlineData && part.inlineData.data) {
                    const mimeType = part.inlineData.mimeType || 'image/png';
                    setAiImage(`data:${mimeType};base64,${part.inlineData.data}`);
                    break;
                }
            }
        }
    } catch (e: any) {
        console.error(e);
        const errorMsg = e.message || e.toString();
        // Specific error handling for Veo/Gemini 3 Pro key requirement
        if (errorMsg.includes("Requested entity was not found") && typeof window !== 'undefined' && (window as any).aistudio) {
             alert("A chave API selecionada expirou ou é inválida para este modelo. Por favor, selecione uma chave novamente.");
             await (window as any).aistudio.openSelectKey();
        } else {
             alert("Erro ao gerar imagem. Tente novamente.");
        }
    } finally {
        setIsGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-[#0F172A] z-50 flex flex-col text-slate-200 animate-fade-in font-sans">
      
      {/* SAVE MODAL */}
      {showSaveModal && (
        <div className="absolute inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#1E293B] p-6 rounded-xl border border-slate-700 w-full max-w-sm shadow-2xl animate-scale-up">
             <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2"><Save size={18} className="text-[#C026D3]"/> Salvar Design</h3>
             <p className="text-xs text-slate-400 mb-4">Dê um nome para identificar esta configuração depois.</p>
             <input 
               type="text"
               value={designName}
               onChange={(e) => setDesignName(e.target.value)}
               placeholder="Ex: Stand 10ft Cliente X"
               className="w-full bg-[#0F172A] border border-slate-600 rounded-lg p-3 text-sm text-white mb-4 focus:border-[#C026D3] focus:outline-none transition-colors"
               autoFocus
               onKeyDown={(e) => e.key === 'Enter' && handleSaveDesign()}
             />
             <div className="flex gap-3">
                <button onClick={() => setShowSaveModal(false)} className="flex-1 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-xs font-bold text-slate-300 transition-colors">Cancelar</button>
                <button onClick={handleSaveDesign} disabled={!designName.trim()} className="flex-1 py-2 bg-[#C026D3] hover:bg-[#A21CAF] rounded-lg text-xs font-bold text-white disabled:opacity-50 transition-colors">Salvar</button>
             </div>
          </div>
        </div>
      )}

      {/* HEADER */}
      <div className="h-16 border-b border-slate-700/50 bg-[#0F172A]/90 backdrop-blur flex items-center justify-between px-6 shrink-0 shadow-md z-30">
        <div className="flex items-center gap-4">
           <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-full transition-colors">
             <ArrowLeft size={20} className="text-slate-400" />
           </button>
           <div>
             <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
               <Box size={18} className="text-[#C026D3]" />
               Smart Simulator <span className="text-xs bg-gradient-to-r from-[#C026D3] to-[#E879F9] px-2 py-0.5 rounded text-white font-mono shadow-lg">V2.1 (Online)</span>
             </h2>
           </div>
        </div>
        
        <div className="flex items-center gap-6">
           {matchedBooth && (
             <div className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold rounded-full flex items-center gap-2 animate-bounce-in">
               <CheckCircle size={14} />
               {matchedBooth.title}
             </div>
           )}
           
           <div className="flex gap-4 border-l border-slate-700 pl-4">
             <div className="text-right">
               <div className="text-[10px] uppercase text-slate-500 font-bold">Largura Total</div>
               <div className={`font-mono font-bold ${totalWidth > 6200 ? 'text-rose-400' : 'text-white'}`}>
                  {totalWidth}mm
               </div>
             </div>
             <div className="text-right">
               <div className="text-[10px] uppercase text-slate-500 font-bold flex items-center justify-end gap-1"><Scale size={10}/> Peso Estimado</div>
               <div className="font-mono font-bold text-sky-400">
                  {totalWeight}kg
               </div>
             </div>
           </div>
           
           <button 
             onClick={handleClearAll}
             disabled={wallLayout.length === 0 && accessoryLayout.length === 0}
             className="p-2 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded-lg transition-colors disabled:opacity-50"
             title="Limpar Tudo"
           >
             <Trash2 size={20} />
           </button>

           <button 
             onClick={() => setShowSaveModal(true)}
             disabled={wallLayout.length === 0}
             className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors disabled:opacity-50"
             title="Salvar Projeto"
           >
             <Save size={20} />
           </button>

           <button 
             onClick={handleGenerateVisual}
             disabled={isGenerating || wallLayout.length === 0}
             className="px-5 py-2 bg-[#C026D3] hover:bg-[#A21CAF] text-white rounded-lg transition-all shadow-[0_0_15px_rgba(192,38,211,0.3)] disabled:opacity-50 flex items-center gap-2 font-bold text-xs uppercase hover:scale-105 active:scale-95"
           >
             {isGenerating ? <Loader2 className="animate-spin" size={16}/> : <Wand2 size={16}/>}
             {isGenerating ? 'Gerando Render...' : 'Visualizar com IA'}
           </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* LEFT SIDEBAR - LIBRARY */}
        <div className="w-80 bg-[#0B0B10] border-r border-slate-700/50 flex flex-col shrink-0 z-20">
          <div className="flex border-b border-slate-700/50">
            <button onClick={() => setActiveTab('modules')} className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider ${activeTab === 'modules' ? 'text-[#E879F9] border-b-2 border-[#E879F9] bg-white/5' : 'text-slate-500 hover:text-white'}`}>Produtos</button>
            <button onClick={() => setActiveTab('ai')} className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider ${activeTab === 'ai' ? 'text-[#E879F9] border-b-2 border-[#E879F9] bg-white/5' : 'text-slate-500 hover:text-white'}`}>Configurações</button>
            <button onClick={() => setActiveTab('saved')} className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider ${activeTab === 'saved' ? 'text-[#E879F9] border-b-2 border-[#E879F9] bg-white/5' : 'text-slate-500 hover:text-white'}`}>Salvos</button>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-2 custom-scrollbar select-none">
            {activeTab === 'modules' && (
              <>
                {expandedSeries.map(series => (
                  <div key={series} className="border border-slate-700/50 rounded-lg bg-[#1E293B]/30 overflow-hidden">
                    <button className="w-full flex justify-between items-center p-3 text-xs font-bold text-slate-300 bg-[#1E293B]/50 hover:bg-[#1E293B] transition-colors">
                      <span>{series === 'Acc' ? 'ACESSÓRIOS & BALCÕES' : `SÉRIE ${series.toUpperCase()}`}</span>
                    </button>
                    <div className="grid grid-cols-2 gap-2 p-2 bg-[#0B0B10]">
                      {(Object.values(modulesMap) as ModuleDef[]).filter(m => m.serie === series).map(module => (
                        <div 
                          key={module.code}
                          draggable
                          onDragStart={(e) => handleDragStart(e, module.code)}
                          onClick={() => addToScene(module.code)}
                          className="bg-[#1E293B] border border-slate-700/50 rounded p-2 cursor-grab active:cursor-grabbing hover:border-[#E879F9] transition-all group flex flex-col gap-2 hover:bg-[#2D3748]"
                        >
                          <div className="h-16 w-full flex items-end justify-center pb-1 relative overflow-hidden bg-slate-900/50 rounded">
                             <ModuleRender moduleDef={module} isAccessory={module.serie === 'Acc'} scale={0.2} />
                             <GripVertical size={12} className="absolute top-1 right-1 text-slate-600 group-hover:text-white opacity-0 group-hover:opacity-100 transition-opacity"/>
                          </div>
                          <div className="flex justify-between items-center px-1">
                            <span className="text-[10px] font-bold text-white truncate max-w-[60px]" title={module.code}>{module.code}</span>
                            <span className="text-[8px] text-slate-500 bg-black/30 px-1 rounded">{module.weight_kg}kg</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </>
            )}

            {activeTab === 'ai' && (
              <div className="p-4 space-y-4">
                 <div className="bg-[#1E293B] p-4 rounded-lg border border-slate-700">
                    <h4 className="text-sm font-bold text-white mb-2 flex items-center gap-2"><Settings size={14}/> Qualidade do Render</h4>
                    <p className="text-xs text-slate-400 mb-3">Defina a resolução da imagem gerada pelo Gemini 3 Pro.</p>
                    <div className="flex gap-2">
                        {['1K', '2K', '4K'].map((size) => (
                            <button
                                key={size}
                                onClick={() => setImageSize(size as any)}
                                className={`flex-1 py-2 rounded text-xs font-bold border transition-colors ${
                                    imageSize === size 
                                    ? 'bg-[#C026D3] text-white border-[#C026D3]' 
                                    : 'bg-slate-800 text-slate-400 border-slate-600 hover:border-slate-500'
                                }`}
                            >
                                {size}
                            </button>
                        ))}
                    </div>
                 </div>

                 <div className="bg-[#1E293B] p-4 rounded-lg border border-slate-700">
                    <h4 className="text-sm font-bold text-white mb-2">Simulação Automática</h4>
                    <p className="text-xs text-slate-400 mb-4">Escolha um tamanho para preencher a área de trabalho.</p>
                    <div className="grid grid-cols-2 gap-2">
                       <button className="py-2 bg-slate-700 hover:bg-slate-600 rounded text-xs text-white border border-slate-600">Stand 10ft</button>
                       <button className="py-2 bg-slate-700 hover:bg-slate-600 rounded text-xs text-white border border-slate-600">Stand 20ft</button>
                    </div>
                 </div>
              </div>
            )}

            {activeTab === 'saved' && (
              <div className="space-y-3">
                {savedDesigns.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-8 text-slate-500">
                    <FolderOpen size={24} className="mb-2 opacity-50" />
                    <p className="text-xs">Nenhum design salvo.</p>
                  </div>
                ) : (
                  savedDesigns.map((design) => (
                    <div key={design.id} className="bg-[#1E293B] border border-slate-700/50 rounded-lg p-3 relative group hover:border-[#E879F9] transition-all">
                       <div className="flex justify-between items-start mb-2">
                          <div>
                            <h4 className="text-sm font-bold text-white truncate max-w-[150px]">{design.name}</h4>
                            <p className="text-[10px] text-slate-500">{new Date(design.createdAt).toLocaleDateString()}</p>
                          </div>
                          <button 
                            onClick={(e) => handleDeleteDesign(design.id, e)}
                            className="text-slate-600 hover:text-red-500 transition-colors"
                          >
                            <Trash2 size={14} />
                          </button>
                       </div>
                       
                       {/* Mini Preview */}
                       <div className="h-16 w-full bg-black/20 rounded mb-2 flex items-end justify-center pb-1 gap-0.5 overflow-hidden">
                          {design.layout.slice(0, 6).map((code, i) => {
                             const m = modulesMap[code];
                             return m ? (
                               <div key={i} className="opacity-70">
                                 <ModuleRender moduleDef={m} scale={0.15} />
                               </div>
                             ) : null;
                          })}
                          {design.layout.length > 6 && <span className="text-[8px] text-slate-600">...</span>}
                       </div>

                       <div className="flex items-center gap-2 text-[9px] text-slate-400 mb-2">
                          <span className="bg-slate-800 px-1.5 py-0.5 rounded">{design.layout.length} Módulos</span>
                          <span className="bg-slate-800 px-1.5 py-0.5 rounded">{design.accessories.length} Acessórios</span>
                       </div>

                       <button 
                         onClick={() => handleLoadDesign(design)}
                         className="w-full py-1.5 bg-slate-700 hover:bg-[#E879F9] hover:text-white rounded text-xs font-bold transition-colors"
                       >
                         Carregar
                       </button>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>

        {/* MAIN CANVAS */}
        <div className="flex-1 bg-[#121218] relative flex flex-col">
           {/* Visualizer Area */}
           <div 
             className="flex-1 relative overflow-hidden flex items-center justify-center"
             onDragOver={handleDragOver}
             onDrop={handleDrop}
           >
              {/* Grid Background */}
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_#334155_1px,_transparent_1px)] bg-[size:40px_40px] opacity-10 pointer-events-none"></div>
              
              {/* Floor Perspective */}
              <div className="absolute bottom-0 w-full h-[350px] bg-gradient-to-t from-[#050508] via-[#0B0B10] to-transparent pointer-events-none"></div>
              
              {/* Floor Horizon Line */}
              <div className="absolute bottom-[200px] left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#C026D3]/50 to-transparent"></div>

              {/* Drop Zone Indicator */}
              {draggedModule && (
                 <div className="absolute inset-4 border-2 border-dashed border-[#E879F9]/50 rounded-2xl bg-[#E879F9]/5 flex items-center justify-center z-0 pointer-events-none animate-pulse">
                    <span className="text-[#E879F9] font-bold text-lg bg-[#0F172A] px-4 py-2 rounded-full border border-[#E879F9]/30">Solte aqui para adicionar</span>
                 </div>
              )}

              {/* Composition */}
              <div className="relative z-10 flex flex-col items-center justify-end h-[600px] w-full pb-[150px] overflow-visible">
                 
                 {/* WALL LAYER (Background) */}
                 <div className="flex items-end justify-center gap-0.5 drop-shadow-[0_20px_50px_rgba(0,0,0,0.8)] transition-all duration-300">
                    {wallLayout.length === 0 && !draggedModule && (
                       <div className="text-slate-600 text-sm font-mono border border-dashed border-slate-700 rounded-xl p-8 flex flex-col items-center gap-2 opacity-50 hover:opacity-100 transition-opacity select-none">
                          <Box size={32} className="text-slate-500 mb-2"/>
                          <p>Área de Montagem Vazia</p>
                          <p className="text-xs text-slate-500">Arraste módulos da esquerda para começar</p>
                       </div>
                    )}
                    {wallLayout.map((code, i) => {
                       const m = modulesMap[code];
                       if (!m) return null;
                       return (
                         <div key={i} className="relative group animate-scale-up origin-bottom">
                            <button 
                              onClick={() => removeFromWall(i)}
                              className="absolute -top-3 right-1/2 translate-x-1/2 text-white bg-red-500 hover:bg-red-600 rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity z-50 shadow-lg transform hover:scale-110"
                              title="Remover"
                            >
                              <X size={10} />
                            </button>
                            <div className="flex flex-col items-center">
                                <ModuleRender moduleDef={m} scale={1} />
                                <span className="mt-2 text-[9px] text-slate-500 font-mono bg-black/40 px-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">{m.code}</span>
                            </div>
                         </div>
                       );
                    })}
                 </div>

                 {/* ACCESSORY LAYER (Foreground) */}
                 <div className="absolute bottom-[80px] flex items-end justify-center gap-16 z-20 w-full pointer-events-none">
                    {accessoryLayout.map((code, i) => {
                       const m = modulesMap[code];
                       if (!m) return null;
                       return (
                         <div key={i} className="relative group animate-fade-in-up pointer-events-auto cursor-pointer hover:z-50">
                            <button 
                              onClick={() => removeFromAccessories(i)}
                              className="absolute -top-3 right-0 text-white bg-red-500 hover:bg-red-600 rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity z-50 shadow-lg transform hover:scale-110"
                            >
                              <X size={10} />
                            </button>
                            <div style={{ width: m.width_mm / 10, height: 120 }} className="relative flex items-end justify-center">
                               <div className="w-full h-full drop-shadow-[0_10px_20px_rgba(0,0,0,0.6)] hover:scale-105 transition-transform duration-200">
                                  <ModuleRender moduleDef={m} isAccessory scale={1} />
                               </div>
                            </div>
                            <div className="absolute -bottom-6 w-full text-center">
                                <span className="text-[9px] text-slate-400 bg-black/60 px-2 py-0.5 rounded-full backdrop-blur-sm">{m.description}</span>
                            </div>
                         </div>
                       );
                    })}
                 </div>
              </div>
           </div>
        </div>

        {/* AI PREVIEW PANEL */}
        {aiImage && (
          <div className="w-[450px] bg-[#0B0B10] border-l border-slate-700/50 flex flex-col p-6 animate-slide-in-right z-30 shadow-2xl">
             <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold text-white flex items-center gap-2"><Sparkles className="text-[#E879F9]" size={20}/> Resultado IA</h3>
                <button onClick={() => setAiImage(null)}><X className="text-slate-500 hover:text-white"/></button>
             </div>
             
             <div className="bg-black rounded-lg border border-slate-700/50 overflow-hidden mb-6 relative group">
                <img src={aiImage} className="w-full h-auto object-cover" alt="Render IA" />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <a 
                      href={aiImage} 
                      download="smart-booth-render.png"
                      className="bg-white text-black px-6 py-3 rounded-full font-bold text-sm flex items-center gap-2 hover:scale-105 transition-transform shadow-xl"
                    >
                      <Download size={16}/> Baixar Imagem
                    </a>
                </div>
             </div>
             
             <div className="p-4 bg-[#1E293B] rounded-lg border border-slate-700/50 flex-1 overflow-y-auto custom-scrollbar">
                <h4 className="text-xs font-bold text-slate-400 uppercase mb-3 flex items-center gap-2"><Box size={12}/> Lista de Materiais</h4>
                <ul className="text-xs text-slate-300 space-y-2 mb-4">
                   {wallLayout.map((c, i) => (
                      <li key={i} className="flex justify-between border-b border-slate-700/50 pb-1">
                        <span>{modulesMap[c]?.description}</span>
                        <span className="text-slate-500 font-mono">{c}</span>
                      </li>
                   ))}
                   {accessoryLayout.map((c, i) => (
                      <li key={i} className="flex justify-between border-b border-slate-700/50 pb-1 text-[#E879F9]">
                        <span>{modulesMap[c]?.description}</span>
                        <span className="text-slate-500 font-mono">{c}</span>
                      </li>
                   ))}
                </ul>
                <div className="mt-auto pt-3 border-t border-slate-600 flex justify-between text-sm font-bold text-white">
                   <span>Peso Total:</span>
                   <span>{totalWeight} kg</span>
                </div>
             </div>
          </div>
        )}

      </div>
    </div>
  );
};
