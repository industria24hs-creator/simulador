
import React, { useState, useEffect } from 'react';
import { SmartSimulator, ModuleRender } from './components/BoothBuilder';
import { Box, Sparkles, Grid, MonitorPlay, Plus, Trash2, Edit, Upload, Image as ImageIcon, X, CheckCircle, Loader2 } from 'lucide-react';
import { MODULES as STATIC_MODULES, INITIAL_BOOTHS as STATIC_BOOTHS } from './data';
import { ModuleDef, BoothTemplate } from './types';
import { supabase } from './lib/supabase';

// --- HOME CAROUSEL COMPONENT ---
const BoothCarousel = ({ booths, modulesMap, onSelect }: { booths: BoothTemplate[], modulesMap: Record<string, ModuleDef>, onSelect: (modules: string[]) => void }) => {
  const featuredBooths = booths.filter(b => b.id.startsWith('Booth2'));
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (featuredBooths.length === 0) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % featuredBooths.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [featuredBooths.length]);

  if (featuredBooths.length === 0) {
    return (
      <div className="relative bg-[#1E293B]/50 backdrop-blur border border-slate-700/50 rounded-2xl p-6 shadow-2xl overflow-hidden h-[400px] flex flex-col items-center justify-center text-slate-500">
         <Box size={40} className="mb-2 opacity-50"/>
         <p>Carregando catálogo...</p>
      </div>
    );
  }

  const currentBooth = featuredBooths[currentIndex];

  return (
    <div className="relative bg-[#1E293B]/50 backdrop-blur border border-slate-700/50 rounded-2xl p-6 shadow-2xl overflow-hidden h-[400px] flex flex-col">
       {/* Background Grid */}
       <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle, #334155 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
       
       <div className="absolute top-4 left-6 z-10">
          <span className="text-[#C026D3] text-xs font-bold tracking-widest uppercase">Destaque do Catálogo</span>
          <h3 className="text-2xl font-bold text-white mt-1">{currentBooth.title}</h3>
          <p className="text-slate-400 text-sm max-w-xs line-clamp-2">{currentBooth.description}</p>
       </div>

       <div className="absolute top-4 right-6 z-10 flex gap-2">
          {featuredBooths.map((_, idx) => (
            <div 
              key={idx} 
              className={`h-1 rounded-full transition-all duration-300 ${idx === currentIndex ? 'w-6 bg-[#E879F9]' : 'w-2 bg-slate-600'}`}
            />
          ))}
       </div>

       {/* Render Booth */}
       <div className="flex-1 flex items-end justify-center pb-12 relative z-0 transition-all duration-500 ease-in-out">
          <div className="flex items-end gap-0.5">
             {currentBooth.modules.map((code, i) => {
                const m = modulesMap[code];
                if (!m) return null;
                return (
                  <div key={`${currentBooth.id}-${i}`} className="animate-fade-in-up" style={{ animationDelay: `${i * 50}ms` }}>
                     <ModuleRender moduleDef={m} isAccessory={m.serie === 'Acc'} scale={0.8} />
                     {/* Reflection */}
                     <div 
                        className="absolute top-full left-0 opacity-20 scale-y-[-1] origin-top pointer-events-none"
                        style={{ 
                          WebkitMaskImage: 'linear-gradient(to bottom, black, transparent)',
                          maskImage: 'linear-gradient(to bottom, black, transparent)' 
                        }}
                      >
                         <ModuleRender moduleDef={m} isAccessory={m.serie === 'Acc'} scale={0.8} />
                      </div>
                  </div>
                );
             })}
          </div>
       </div>

       <div className="absolute bottom-6 left-0 right-0 flex justify-center z-20">
          <button 
            onClick={() => onSelect(currentBooth.modules)}
            className="px-6 py-3 bg-white text-slate-900 rounded-full font-bold text-sm shadow-lg hover:bg-[#E879F9] hover:text-white transition-all transform hover:scale-105 flex items-center gap-2"
          >
            <MonitorPlay size={16} /> Simular este Design
          </button>
       </div>
    </div>
  );
};

// --- MAIN APP ---
export default function App() {
  const [view, setView] = useState<'home' | 'simulator' | 'catalog' | 'admin'>('home');
  const [selectedBoothModules, setSelectedBoothModules] = useState<string[]>([]);
  
  // Data State
  const [modulesMap, setModulesMap] = useState<Record<string, ModuleDef>>(STATIC_MODULES);
  const [booths, setBooths] = useState<BoothTemplate[]>(STATIC_BOOTHS);
  
  // Admin Form State
  const [newModule, setNewModule] = useState<Partial<ModuleDef>>({ serie: 'A', shape: 'rect' });
  const [editingId, setEditingId] = useState<string | null>(null); // Track which item is being edited
  const [imageFile, setImageFile] = useState<File | null>(null); // Track selected file
  const [uploading, setUploading] = useState(false);

  // Fetch Data from Supabase
  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data: dbModules, error: errMod } = await supabase.from('modules').select('*');
        const { data: dbBooths, error: errBooth } = await supabase.from('booths').select('*');

        if (errMod) console.warn("Supabase modules fetch failed, using static.");
        if (errBooth) console.warn("Supabase booths fetch failed, using static.");

        if (dbModules && dbModules.length > 0) {
          const map: Record<string, ModuleDef> = {};
          dbModules.forEach((m: any) => map[m.code] = m);
          setModulesMap(map);
        }

        if (dbBooths && dbBooths.length > 0) {
          setBooths(dbBooths as BoothTemplate[]);
        }
      } catch (e) {
        console.error("Connection error:", e);
      }
    };
    fetchData();
  }, []);

  // Helper: Upload Image to Supabase Storage
  const handleImageUpload = async (file: File): Promise<string | null> => {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}.${fileExt}`;
      const filePath = `${fileName}`;

      // Upload to 'module-images' bucket
      const { error: uploadError } = await supabase.storage
        .from('module-images')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      // Get Public URL
      const { data } = supabase.storage
        .from('module-images')
        .getPublicUrl(filePath);

      return data.publicUrl;
    } catch (error) {
      console.error('Error uploading image:', error);
      alert('Erro ao fazer upload da imagem.');
      return null;
    }
  };

  // Admin Actions: Create or Update
  const handleSaveModule = async () => {
    if (!newModule.code || !newModule.width_mm || !newModule.height_mm) return alert("Preencha os campos obrigatórios");
    
    setUploading(true);
    try {
      let imageUrl = newModule.imageUrl;

      // If a new file was selected, upload it first
      if (imageFile) {
        const uploadedUrl = await handleImageUpload(imageFile);
        if (uploadedUrl) imageUrl = uploadedUrl;
      }

      const moduleData = { ...newModule, imageUrl };

      if (editingId) {
        // UPDATE
        const { error } = await supabase
          .from('modules')
          .update(moduleData)
          .eq('code', editingId);
        
        if (error) throw error;
        alert("Produto atualizado com sucesso!");
      } else {
        // INSERT
        const { error } = await supabase.from('modules').insert([moduleData]);
        if (error) throw error;
        alert("Módulo adicionado com sucesso!");
      }
      
      // Update local state (Optimistic UI update)
      setModulesMap(prev => ({ ...prev, [moduleData.code!]: moduleData as ModuleDef }));
      
      // Reset Form
      setNewModule({ serie: 'A', shape: 'rect' });
      setEditingId(null);
      setImageFile(null);

    } catch (e: any) {
      alert("Erro ao salvar: " + e.message);
    } finally {
      setUploading(false);
    }
  };

  const handleEditClick = (module: ModuleDef) => {
    setNewModule(module);
    setEditingId(module.code);
    setImageFile(null); // Reset file input
    // Scroll to top of form
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setNewModule({ serie: 'A', shape: 'rect' });
    setEditingId(null);
    setImageFile(null);
  };

  const handleDeleteModule = async (code: string) => {
    if(!window.confirm(`Excluir ${code}?`)) return;
    try {
      const { error } = await supabase.from('modules').delete().eq('code', code);
      if (error) throw error;
      
      const newMap = { ...modulesMap };
      delete newMap[code];
      setModulesMap(newMap);
    } catch (e: any) {
      alert("Erro ao excluir: " + e.message);
    }
  };

  const startSimulator = (modules: string[] = []) => {
    setSelectedBoothModules(modules);
    setView('simulator');
  };

  return (
    <div className="min-h-screen w-full bg-[#0F172A] text-slate-200 selection:bg-[#C026D3] selection:text-white font-sans relative">
      
      {/* GLOBAL NAVBAR */}
      <nav className="border-b border-slate-700/50 bg-[#0F172A]/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
           <div className="flex items-center gap-3 cursor-pointer" onClick={() => setView('home')}>
             <div className="w-8 h-8 bg-gradient-to-tr from-[#C026D3] to-[#701A75] rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(192,38,211,0.5)]">
               <Box className="text-white" size={18} />
             </div>
             <div>
                <h1 className="text-lg font-bold tracking-tight text-white">Smart<span className="text-[#E879F9]">Signage</span></h1>
             </div>
           </div>
           
           <div className="flex items-center gap-1">
              <button onClick={() => setView('home')} className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${view === 'home' ? 'text-white bg-white/5' : 'text-slate-400 hover:text-white'}`}>Home</button>
              <button onClick={() => setView('catalog')} className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${view === 'catalog' ? 'text-white bg-white/5' : 'text-slate-400 hover:text-white'}`}>Catálogo</button>
              <button onClick={() => setView('admin')} className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${view === 'admin' ? 'text-white bg-white/5' : 'text-slate-400 hover:text-white'}`}>Admin</button>
              <button 
                onClick={() => startSimulator([])}
                className="ml-4 px-5 py-2 bg-[#C026D3] hover:bg-[#A21CAF] text-white rounded-full text-xs font-bold uppercase tracking-wider transition-all shadow-lg shadow-purple-900/20"
              >
                Simulador
              </button>
           </div>
        </div>
      </nav>

      {/* VIEWS */}
      
      {/* 1. HOME VIEW */}
      {view === 'home' && (
        <div className="max-w-7xl mx-auto px-6 py-20 animate-fade-in">
           <div className="flex flex-col lg:flex-row items-center gap-16">
              <div className="flex-1 space-y-8">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#C026D3]/10 border border-[#C026D3]/20 rounded-full text-[#E879F9] text-xs font-bold uppercase tracking-wider">
                  <Sparkles size={12} /> Nova Versão 2.1 Online
                </div>
                
                <h2 className="text-5xl lg:text-7xl font-extrabold leading-tight tracking-tight text-white">
                  Arquitetura <br/>
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E879F9] to-[#C026D3]">Efêmera Modular.</span>
                </h2>
                
                <p className="text-lg text-slate-400 leading-relaxed max-w-xl">
                  Simule stands modulares, explore nosso catálogo e utilize IA para gerar layouts estruturais em segundos.
                </p>

                <div className="flex flex-wrap gap-4 pt-4">
                  <button 
                    onClick={() => startSimulator([])}
                    className="h-14 px-8 bg-white text-slate-900 rounded-xl font-bold text-lg flex items-center gap-3 hover:bg-slate-200 transition-all"
                  >
                    <MonitorPlay size={20} /> Iniciar Simulador
                  </button>
                  <button 
                    onClick={() => setView('catalog')}
                    className="h-14 px-8 bg-[#1E293B] border border-slate-700 hover:border-[#C026D3] text-white rounded-xl font-bold text-lg transition-all flex items-center gap-3"
                  >
                    <Grid size={20} /> Ver Catálogo
                  </button>
                </div>
              </div>

              {/* Dynamic Carousel Preview */}
              <div className="flex-1 w-full max-w-2xl">
                 <BoothCarousel booths={booths} modulesMap={modulesMap} onSelect={startSimulator} />
              </div>
           </div>
        </div>
      )}

      {/* 2. CATALOG VIEW */}
      {view === 'catalog' && (
        <div className="max-w-7xl mx-auto px-6 py-10 animate-fade-in">
           <div className="flex justify-between items-end mb-8 border-b border-slate-700 pb-4">
             <div>
               <h2 className="text-3xl font-bold text-white mb-2">Catálogo de Booths</h2>
               <p className="text-slate-400">Modelos pré-definidos prontos para produção.</p>
             </div>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
             {booths.map(booth => (
               <div key={booth.id} className="bg-[#1E293B] border border-slate-700 rounded-xl overflow-hidden hover:border-[#C026D3] transition-all group">
                  <div className="h-40 bg-[#0F172A] relative flex items-center justify-center p-4">
                     {/* Dynamic Preview for Catalog */}
                     <div className="flex items-end gap-0.5 transform scale-75">
                        {booth.modules.map((code, i) => {
                           const m = modulesMap[code];
                           if (!m) return null;
                           return (
                             <div key={i} className="opacity-90">
                               <ModuleRender moduleDef={m} isAccessory={m.serie === 'Acc'} scale={0.4} />
                             </div>
                           );
                        })}
                     </div>
                  </div>
                  <div className="p-4">
                    <div className="flex justify-between items-start mb-2">
                       <h3 className="font-bold text-white text-lg">{booth.title}</h3>
                       <span className="text-[10px] bg-white/10 px-2 py-1 rounded text-white">{booth.size}</span>
                    </div>
                    <p className="text-xs text-slate-500 font-mono mb-4 truncate">{booth.modules.join(" - ")}</p>
                    <button 
                      onClick={() => startSimulator(booth.modules)}
                      className="w-full py-2 bg-[#C026D3]/10 text-[#E879F9] border border-[#C026D3]/20 rounded-lg text-sm font-bold hover:bg-[#C026D3] hover:text-white transition-colors"
                    >
                      Simular / Editar
                    </button>
                  </div>
               </div>
             ))}
           </div>
        </div>
      )}

      {/* 3. ADMIN VIEW */}
      {view === 'admin' && (
         <div className="max-w-7xl mx-auto px-6 py-10 animate-fade-in">
            <h2 className="text-3xl font-bold text-white mb-8">Administração (Supabase)</h2>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
               {/* ADD/EDIT FORM */}
               <div className="bg-[#1E293B] border border-slate-700 rounded-xl p-6 h-fit sticky top-24">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-bold text-white">{editingId ? 'Editar Produto' : 'Adicionar Produto'}</h3>
                    {editingId && (
                      <button onClick={handleCancelEdit} className="text-xs text-slate-400 hover:text-white flex items-center gap-1">
                        <X size={12}/> Cancelar
                      </button>
                    )}
                  </div>
                  
                  <div className="space-y-3">
                     <div className="space-y-1">
                       <label className="text-[10px] text-slate-400 uppercase font-bold">Código SKU</label>
                       <input 
                         className="w-full bg-slate-800 border border-slate-600 rounded p-2 text-sm text-white focus:border-[#C026D3] outline-none disabled:opacity-50" 
                         placeholder="Ex: A1" 
                         value={newModule.code || ''} 
                         onChange={e => setNewModule({...newModule, code: e.target.value})} 
                         disabled={!!editingId} // Disable SKU editing on update
                       />
                     </div>

                     <div className="space-y-1">
                       <label className="text-[10px] text-slate-400 uppercase font-bold">Série</label>
                       <select className="w-full bg-slate-800 border border-slate-600 rounded p-2 text-sm text-white focus:border-[#C026D3] outline-none" value={newModule.serie} onChange={e => setNewModule({...newModule, serie: e.target.value})}>
                          {['A', 'B', 'C', 'D', 'Wall', 'Acc', 'Rack', 'Banner'].map(s => <option key={s} value={s}>Série {s}</option>)}
                       </select>
                     </div>

                     <div className="flex gap-2">
                       <div className="flex-1 space-y-1">
                         <label className="text-[10px] text-slate-400 uppercase font-bold">Largura (mm)</label>
                         <input type="number" className="w-full bg-slate-800 border border-slate-600 rounded p-2 text-sm text-white focus:border-[#C026D3] outline-none" placeholder="0" value={newModule.width_mm || ''} onChange={e => setNewModule({...newModule, width_mm: Number(e.target.value)})} />
                       </div>
                       <div className="flex-1 space-y-1">
                         <label className="text-[10px] text-slate-400 uppercase font-bold">Altura (mm)</label>
                         <input type="number" className="w-full bg-slate-800 border border-slate-600 rounded p-2 text-sm text-white focus:border-[#C026D3] outline-none" placeholder="0" value={newModule.height_mm || ''} onChange={e => setNewModule({...newModule, height_mm: Number(e.target.value)})} />
                       </div>
                     </div>

                     <div className="space-y-1">
                        <label className="text-[10px] text-slate-400 uppercase font-bold">Peso (kg)</label>
                        <input type="number" className="w-full bg-slate-800 border border-slate-600 rounded p-2 text-sm text-white focus:border-[#C026D3] outline-none" placeholder="0.0" value={newModule.weight_kg || ''} onChange={e => setNewModule({...newModule, weight_kg: Number(e.target.value)})} />
                     </div>

                     <div className="space-y-1">
                        <label className="text-[10px] text-slate-400 uppercase font-bold">Formato Geométrico</label>
                        <select className="w-full bg-slate-800 border border-slate-600 rounded p-2 text-sm text-white focus:border-[#C026D3] outline-none" value={newModule.shape} onChange={e => setNewModule({...newModule, shape: e.target.value as any})}>
                            <option value="rect">Retangular (Padrão)</option>
                            <option value="slope">Inclinado (Slope)</option>
                            <option value="arch">Arco (Arch)</option>
                            <option value="wave">Curva S (Wave)</option>
                            <option value="curve">Curva Padrão (Curve)</option>
                            <option value="concave">Côncavo</option>
                            <option value="u_shape">Formato U</option>
                            <option value="column">Coluna/Torre</option>
                            <option value="rack">Rack/Display</option>
                            <option value="banner">Banner</option>
                            <option value="counter_rect">Balcão Retangular</option>
                            <option value="counter_oval">Balcão Oval</option>
                            <option value="stand_tv">Suporte TV</option>
                            <option value="light">Luz</option>
                        </select>
                     </div>

                     <div className="space-y-1">
                        <label className="text-[10px] text-slate-400 uppercase font-bold">Descrição</label>
                        <input className="w-full bg-slate-800 border border-slate-600 rounded p-2 text-sm text-white focus:border-[#C026D3] outline-none" placeholder="Nome do produto" value={newModule.description || ''} onChange={e => setNewModule({...newModule, description: e.target.value})} />
                     </div>

                     {/* IMAGE UPLOAD */}
                     <div className="space-y-1">
                        <label className="text-[10px] text-slate-400 uppercase font-bold">Imagem do Produto (3D/Recorte)</label>
                        <div className="flex items-center gap-2">
                           <label className="flex-1 cursor-pointer bg-slate-800 hover:bg-slate-700 border border-slate-600 border-dashed rounded-lg p-3 flex flex-col items-center justify-center transition-colors">
                              <div className="flex items-center gap-2 text-slate-400">
                                 {imageFile ? <CheckCircle className="text-emerald-500" size={16}/> : <Upload size={16}/>}
                                 <span className="text-xs truncate max-w-[150px]">{imageFile ? imageFile.name : "Clique para upload"}</span>
                              </div>
                              <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files && setImageFile(e.target.files[0])} />
                           </label>
                           {newModule.imageUrl && !imageFile && (
                             <div className="h-10 w-10 bg-black/50 rounded flex items-center justify-center border border-slate-600">
                               <img src={newModule.imageUrl} className="h-full w-full object-contain p-1" alt="Atual" />
                             </div>
                           )}
                        </div>
                     </div>

                     <button 
                       onClick={handleSaveModule} 
                       disabled={uploading}
                       className="w-full bg-[#C026D3] text-white font-bold py-3 rounded-lg hover:bg-[#A21CAF] transition-colors shadow-lg flex items-center justify-center gap-2 disabled:opacity-50 mt-4"
                     >
                       {uploading ? <Loader2 className="animate-spin" size={18}/> : (editingId ? <><Edit size={18}/> Atualizar Produto</> : <><Plus size={18}/> Adicionar Produto</>)}
                     </button>
                  </div>
               </div>

               {/* LIST TABLE */}
               <div className="lg:col-span-2 bg-[#1E293B] border border-slate-700 rounded-xl overflow-hidden h-fit">
                  <div className="p-4 bg-slate-800 border-b border-slate-700 flex justify-between items-center">
                      <h3 className="font-bold text-white flex items-center gap-2"><Grid size={18}/> Módulos Cadastrados ({Object.keys(modulesMap).length})</h3>
                  </div>
                  <div className="overflow-x-auto max-h-[700px] custom-scrollbar">
                    <table className="w-full text-left text-sm text-slate-400">
                        <thead className="bg-slate-900 text-slate-200 uppercase text-xs sticky top-0 z-10 shadow-sm">
                          <tr>
                              <th className="p-4">Img</th>
                              <th className="p-4">SKU</th>
                              <th className="p-4">Dimensões</th>
                              <th className="p-4">Formato</th>
                              <th className="p-4 text-right">Ações</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-700">
                          {(Object.values(modulesMap) as ModuleDef[]).map(m => (
                              <tr key={m.code} className="hover:bg-slate-800/50 transition-colors">
                                <td className="p-4">
                                   <div className="w-10 h-10 bg-slate-900 rounded flex items-center justify-center overflow-hidden border border-slate-700">
                                      {m.imageUrl ? (
                                        <img src={m.imageUrl} className="w-full h-full object-contain" alt={m.code} onError={(e) => (e.currentTarget.style.display = 'none')} />
                                      ) : (
                                        <ImageIcon size={16} className="opacity-20"/>
                                      )}
                                   </div>
                                </td>
                                <td className="p-4 font-bold text-white">{m.code}</td>
                                <td className="p-4 font-mono text-xs">{m.width_mm} x {m.height_mm}mm</td>
                                <td className="p-4 capitalize text-xs bg-slate-800/30 rounded px-2 py-1">{m.shape}</td>
                                <td className="p-4 text-right">
                                    <div className="flex justify-end gap-2">
                                      <button onClick={() => handleEditClick(m)} className="p-2 text-sky-400 hover:text-white hover:bg-sky-500/20 rounded transition-colors" title="Editar">
                                        <Edit size={16}/>
                                      </button>
                                      <button onClick={() => handleDeleteModule(m.code)} className="p-2 text-rose-400 hover:text-white hover:bg-rose-500/20 rounded transition-colors" title="Excluir">
                                        <Trash2 size={16}/>
                                      </button>
                                    </div>
                                </td>
                              </tr>
                          ))}
                        </tbody>
                    </table>
                  </div>
               </div>
            </div>
         </div>
      )}

      {/* 4. SIMULATOR OVERLAY */}
      {view === 'simulator' && (
        <SmartSimulator 
          onClose={() => setView('home')} 
          initialLayout={selectedBoothModules}
          modulesMap={modulesMap}
          availableBooths={booths}
        />
      )}

    </div>
  );
}
