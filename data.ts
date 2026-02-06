import { ModuleDef, BoothTemplate } from './types';

// Real Product Data from Catalog & Modular Series
export const MODULES: Record<string, ModuleDef> = {
  // --- REAL SKUs (Catalog) ---
  "E17H05": { 
    code: "E17H05", serie: "Wall", width_mm: 2922, height_mm: 2280, weight_kg: 11.0, 
    shape: "rect", description: "Parede Reta Padrão (10ft)", imageUrl: "/assets/placeholders/E17H05.png" 
  },
  "E17H01": { 
    code: "E17H01", serie: "Wall", width_mm: 3000, height_mm: 2280, weight_kg: 11.0, 
    shape: "curve", description: "Parede Curva Padrão (10ft)", imageUrl: "/assets/placeholders/E17H01.png" 
  },
  "EM-17V25": { 
    code: "EM-17V25", serie: "Wall", width_mm: 3000, height_mm: 2400, weight_kg: 9.0, 
    shape: "wave", description: "Parede 3D Backwall (Design Curvo)", imageUrl: "/assets/placeholders/EM-17V25.png" 
  },
  "EM-17T1": { 
    code: "EM-17T1", serie: "Wall", width_mm: 5960, height_mm: 2280, weight_kg: 35.0, 
    shape: "concave", description: "Parede Côncava Redonda (20ft)", imageUrl: "/assets/placeholders/EM-17T1.png" 
  },
  "EM-17T2": { 
    code: "EM-17T2", serie: "Wall", width_mm: 6096, height_mm: 2280, weight_kg: 34.0, 
    shape: "concave", description: "Parede Côncava Quadrada", imageUrl: "/assets/placeholders/EM-17T2.png" 
  },
  "E17U03": { 
    code: "E17U03", serie: "Wall", width_mm: 2750, height_mm: 2280, weight_kg: 22.0, 
    shape: "u_shape", description: "Parede Formato U (10ft)", imageUrl: "/assets/placeholders/E17U03.png" 
  },
  "EM-17G1": { 
    code: "EM-17G1", serie: "Wall", width_mm: 6000, height_mm: 3000, weight_kg: 18.0, 
    shape: "arch", description: "Estrutura em Arco Grande (6m)", imageUrl: "/assets/placeholders/EM-17G1.png" 
  },
  "E20U07": { 
    code: "E20U07", serie: "Wall", width_mm: 6096, height_mm: 3000, weight_kg: 19.0, 
    shape: "arch", description: "LED 3D Arch Booth", imageUrl: "/assets/placeholders/E20U07.png" 
  },
  "EM-17V5": { 
    code: "EM-17V5", serie: "Wall", width_mm: 1200, height_mm: 2280, weight_kg: 6.0, 
    shape: "column", description: "Provador Portátil (Fitting Room)", imageUrl: "/assets/placeholders/EM-17V5.png" 
  },
  "EM-17F": { 
    code: "EM-17F", serie: "Wall", width_mm: 800, height_mm: 3000, weight_kg: 8.2, 
    shape: "column", description: "Coluna de Sinalização Alta (3m)", imageUrl: "/assets/placeholders/EM-17F.png" 
  },

  // --- SÉRIE A (1000mm) ---
  "A1": { code: "A1", serie: "A", width_mm: 1000, height_mm: 2280, weight_kg: 5.0, shape: "rect", description: "Painel Reto (1m)", imageUrl: "/assets/placeholders/A1.png" },
  "A2": { code: "A2", serie: "A", width_mm: 1000, height_mm: 2524, weight_kg: 5.5, shape: "rect", description: "Painel Reto Alto (2.5m)", imageUrl: "/assets/placeholders/A2.png" },
  "A3": { code: "A3", serie: "A", width_mm: 1000, height_mm: 3246, weight_kg: 6.5, shape: "column", description: "Torre Extra Alta (3.2m)", imageUrl: "/assets/placeholders/A3.png" },
  "A4": { code: "A4", serie: "A", width_mm: 1000, height_mm: 2524, weight_kg: 5.5, shape: "slope", description: "Painel Inclinado (Slope)", imageUrl: "/assets/placeholders/A4.png" },
  "A5": { code: "A5", serie: "A", width_mm: 1000, height_mm: 2524, weight_kg: 5.5, shape: "arch", description: "Painel Arredondado (Arch)", imageUrl: "/assets/placeholders/A5.png" },
  "A6": { code: "A6", serie: "A", width_mm: 1000, height_mm: 2524, weight_kg: 5.5, shape: "wave", description: "Painel Curvo 'S' (Snake)", imageUrl: "/assets/placeholders/A6.png" },
  "A7": { code: "A7", serie: "A", width_mm: 1000, height_mm: 2580, weight_kg: 8.0, shape: "monitor", description: "Quiosque Multimídia", imageUrl: "/assets/placeholders/A7.png" },

  // --- SÉRIE B (1500mm) ---
  "B1": { code: "B1", serie: "B", width_mm: 1500, height_mm: 2280, weight_kg: 7.0, shape: "rect", description: "Painel Largo (1.5m)", imageUrl: "/assets/placeholders/B1.png" },
  "B2": { code: "B2", serie: "B", width_mm: 1500, height_mm: 2524, weight_kg: 7.5, shape: "rect", description: "Painel Largo Alto (2.5m)", imageUrl: "/assets/placeholders/B2.png" },
  "B3": { code: "B3", serie: "B", width_mm: 1500, height_mm: 3246, weight_kg: 9.0, shape: "column", description: "Torre Larga (3.2m)", imageUrl: "/assets/placeholders/B3.png" },
  "B4": { code: "B4", serie: "B", width_mm: 1500, height_mm: 2524, weight_kg: 7.5, shape: "slope", description: "Painel Largo Inclinado", imageUrl: "/assets/placeholders/B4.png" },
  "B5": { code: "B5", serie: "B", width_mm: 1500, height_mm: 2524, weight_kg: 7.5, shape: "arch", description: "Painel Largo Arredondado", imageUrl: "/assets/placeholders/B5.png" },
  "B6": { code: "B6", serie: "B", width_mm: 1500, height_mm: 2524, weight_kg: 7.5, shape: "wave", description: "Painel Largo 'S'", imageUrl: "/assets/placeholders/B6.png" },

  // --- SÉRIE C (2000mm) ---
  "C1": { code: "C1", serie: "C", width_mm: 2000, height_mm: 2280, weight_kg: 9.0, shape: "rect", description: "Parede 2m Padrão", imageUrl: "/assets/placeholders/C1.png" },
  "C2": { code: "C2", serie: "C", width_mm: 2000, height_mm: 2524, weight_kg: 10.0, shape: "rect", description: "Parede 2m Alta", imageUrl: "/assets/placeholders/C2.png" },
  "C3": { code: "C3", serie: "C", width_mm: 2000, height_mm: 3246, weight_kg: 12.0, shape: "column", description: "Parede Torre 2m", imageUrl: "/assets/placeholders/C3.png" },
  "C4": { code: "C4", serie: "C", width_mm: 2000, height_mm: 2524, weight_kg: 10.0, shape: "slope", description: "Parede 2m Inclinada", imageUrl: "/assets/placeholders/C4.png" },
  "C5": { code: "C5", serie: "C", width_mm: 2000, height_mm: 2524, weight_kg: 10.0, shape: "arch", description: "Parede 2m Arredondada", imageUrl: "/assets/placeholders/C5.png" },

  // --- SÉRIE D (2400mm) ---
  "D1": { code: "D1", serie: "D", width_mm: 2400, height_mm: 2280, weight_kg: 11.0, shape: "rect", description: "Parede 2.4m Padrão", imageUrl: "/assets/placeholders/D1.png" },
  "D2": { code: "D2", serie: "D", width_mm: 2400, height_mm: 2524, weight_kg: 12.0, shape: "rect", description: "Parede 2.4m Alta", imageUrl: "/assets/placeholders/D2.png" },
  "D3": { code: "D3", serie: "D", width_mm: 2400, height_mm: 3246, weight_kg: 14.0, shape: "column", description: "Parede Torre 2.4m", imageUrl: "/assets/placeholders/D3.png" },
  "D4": { code: "D4", serie: "D", width_mm: 2400, height_mm: 2524, weight_kg: 12.0, shape: "slope", description: "Parede 2.4m Inclinada", imageUrl: "/assets/placeholders/D4.png" },
  "D5": { code: "D5", serie: "D", width_mm: 2400, height_mm: 2524, weight_kg: 12.0, shape: "arch", description: "Parede 2.4m Arredondada", imageUrl: "/assets/placeholders/D5.png" },

  // --- DISPLAYS & RACKS ---
  "EM-17V22": { code: "EM-17V22", serie: "Rack", width_mm: 1330, height_mm: 2280, weight_kg: 14.5, shape: "rack", description: "Rack Semicircular", imageUrl: "/assets/placeholders/EM-17V22.png" },
  "EM-17V23": { code: "EM-17V23", serie: "Rack", width_mm: 2660, height_mm: 2280, weight_kg: 23.0, shape: "rack", description: "Double Semi-Moon Rack", imageUrl: "/assets/placeholders/EM-17V23.png" },
  "EM-17V14": { code: "EM-17V14", serie: "Rack", width_mm: 930, height_mm: 2280, weight_kg: 18.5, shape: "rack", description: "Rack Integrado à Parede", imageUrl: "/assets/placeholders/EM-17V14.png" },
  "EM-17V11": { code: "EM-17V11", serie: "Rack", width_mm: 595, height_mm: 1900, weight_kg: 13.5, shape: "rack", description: "Rack Oval de Chão", imageUrl: "/assets/placeholders/EM-17V11.png" },
  "EM-17B": { code: "EM-17B", serie: "Banner", width_mm: 1222, height_mm: 2280, weight_kg: 11.0, shape: "banner", description: "Banner Premium 48in", imageUrl: "/assets/placeholders/EM-17B.png" },
  "EM-17B1": { code: "EM-17B1", serie: "Banner", width_mm: 915, height_mm: 2280, weight_kg: 8.0, shape: "banner", description: "Banner Econômico 36in", imageUrl: "/assets/placeholders/EM-17B1.png" },

  // --- COUNTERS & ACCESSORIES (SÉRIE ACC) ---
  "EM-Z10": { code: "EM-Z10", serie: "Acc", width_mm: 965, height_mm: 965, weight_kg: 9.5, shape: "counter_rect", description: "Balcão Podium Easy Fabric", imageUrl: "/assets/placeholders/EM-Z10.png" },
  "M09H20": { code: "M09H20", serie: "Acc", width_mm: 460, height_mm: 100, weight_kg: 0.6, shape: "light", description: "LED Display Light", imageUrl: "/assets/placeholders/M09H20.png" },
  "Z01": { code: "Z01", serie: "Acc", width_mm: 710, height_mm: 2283, weight_kg: 13.0, shape: "column", description: "Conector Estrutural", imageUrl: "/assets/placeholders/Z01.png" },
};

export const INITIAL_BOOTHS: BoothTemplate[] = [
  { 
    id: "Booth201", title: "Booth 201 - Symmetry", 
    modules: ["A2", "C4", "C4", "A2"], 
    accessories: ["EM-Z10", "EM-Z10"],
    size: "20ft", description: "Design simétrico com laterais retas e centro inclinado." 
  },
  { 
    id: "Booth202", title: "Booth 202 - Dynamic", 
    modules: ["B1", "D2", "B4"], 
    accessories: ["EM-Z10", "M09H20"],
    size: "20ft", description: "Combinação de painéis retos e inclinados." 
  },
  { 
    id: "Booth203", title: "Booth 203 - Wings", 
    modules: ["B4", "D2", "B4"], 
    accessories: ["EM-Z10", "EM-Z10"],
    size: "20ft", description: "Centro alto com 'asas' laterais inclinadas." 
  },
  { 
    id: "Booth204", title: "Booth 204 - Fortress", 
    modules: ["A3", "C4", "C4", "A3"], 
    accessories: ["EM-Z10", "EM-Z10", "EM-Z10"],
    size: "20ft", description: "Torres laterais robustas com fundo dinâmico." 
  },
  { 
    id: "Booth205", title: "Booth 205 - Arched", 
    modules: ["C5", "C2", "C5"], 
    accessories: ["EM-Z10", "M09H20"],
    size: "20ft", description: "Suavidade com painéis arredondados nas pontas." 
  },
  { 
    id: "Booth206", title: "Booth 206 - Center Dome", 
    modules: ["B1", "D5", "B1"], 
    accessories: ["EM-Z10", "EM-Z10"],
    size: "20ft", description: "Destaque central com arco grande." 
  },
  { 
    id: "Booth207", title: "Booth 207 - Slope Flow", 
    modules: ["C4", "D4", "A4"], 
    accessories: ["EM-Z10", "M09H20"],
    size: "20ft", description: "Fluxo contínuo de inclinação da esquerda para direita." 
  },
  { 
    id: "Booth208", title: "Booth 208 - Mixed", 
    modules: ["D4", "B5", "B4"], 
    accessories: ["EM-Z10", "EM-Z10"],
    size: "20ft", description: "Mix de formas geométricas e orgânicas." 
  },
  { 
    id: "Booth209", title: "Booth 209 - Block", 
    modules: ["B2", "D2", "B2"], 
    accessories: ["EM-Z10", "EM-Z10"],
    size: "20ft", description: "Parede sólida e imponente de altura uniforme." 
  },
  { 
    id: "Booth210", title: "Booth 210 - Split Tower", 
    modules: ["D1", "A3", "D1"], 
    accessories: ["EM-Z10", "M09H20"],
    size: "20ft", description: "Torre central dividindo dois grandes painéis." 
  },
  { 
    id: "Booth211", title: "Booth 211 - Complex", 
    modules: ["A4", "A6", "C1", "A6", "A4"], 
    accessories: ["EM-Z10"],
    size: "20ft", description: "Design complexo com curvas em S e inclinações." 
  },
  { 
    id: "Booth212", title: "Booth 212 - Asymmetric", 
    modules: ["B1", "D5", "B4"], 
    accessories: ["EM-Z10", "EM-Z10"],
    size: "20ft", description: "Assimetria moderna com arco e inclinação." 
  },
  // --- FORMULA EXAMPLES (Legacy) ---
  { 
    id: "StraightSet1", 
    title: "Estande Reta 10ft (Básico)", 
    modules: ["E17H05"], 
    accessories: ["EM-Z10", "M09H20", "M09H20"], 
    size: "10ft", 
    description: "Configuração clássica: Parede Reta + Balcão + 2 Luzes." 
  },
  { 
    id: "CurvedSet1", 
    title: "Estande Curvo 10ft", 
    modules: ["E17H01"], 
    accessories: ["EM-Z10", "M09H20", "M09H20"], 
    size: "10ft", 
    description: "Parede curva suave para maior profundidade visual." 
  },
  { 
    id: "RackCombo20ft", 
    title: "Estande Híbrido com Racks", 
    modules: ["E17H05", "EM-17V14", "E17H05"], 
    accessories: ["EM-Z10", "EM-17V11"], 
    size: "20ft", 
    description: "Combinação de paredes retas com módulo central de prateleira." 
  },
];