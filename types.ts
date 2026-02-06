export type ModuleShape = 
  | 'rect' 
  | 'slope' 
  | 'curve'     // Curved Application
  | 'concave'   // Round/Square Concave
  | 'arch'      // Dome/Arredondado
  | 'wave'      // Snake/S-Shape
  | 'monitor'   // Quiosque com TV
  | 'counter_oval' 
  | 'counter_rect' 
  | 'stand_tv'
  | 'rack'      // Shelving units
  | 'column'    // Towers
  | 'u_shape'   // U-Shaped walls
  | 'banner'    // Rollups/Banners
  | 'light';    // Accessories

export interface ModuleDef {
  code: string;
  serie: string;
  width_mm: number;
  height_mm: number;
  weight_kg: number; // Added weight for logistics calculation
  shape: ModuleShape;
  description: string;
  notes?: string;
  imageUrl?: string;
}

export interface BoothTemplate {
  id: string;
  title: string;
  modules: string[]; // Wall modules
  accessories?: string[]; // Floor modules
  size: '10ft' | '20ft' | 'LED' | 'Custom';
  description?: string;
  isGenerated?: boolean;
}

export interface SavedDesign {
  id: string;
  name: string;
  layout: string[];
  accessories: string[];
  createdAt: number;
  thumbnailSvg?: string;
}