import { useState, useMemo } from 'react';
import { Search, X, SlidersHorizontal, Image as ImageIcon, ExternalLink } from 'lucide-react';
import dataRaw from './data.json'; 
import fujiLogo from './assets/fujifilm-logo.svg'; 

// --- Types ---
type RecipeSettings = Record<string, string | undefined>;
type Recipe = {
  title: string;
  url: string;
  base_film_simulation: string;
  settings: RecipeSettings;
  images: string[];
};

const data = dataRaw as Recipe[];

export const Gallery = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBaseSim, setSelectedBaseSim] = useState<string>('All');
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);

  const baseSimulations = useMemo(() => {
    const sims = new Set(data.map(d => {
      const sim = d.base_film_simulation;
      if (!sim) return null;
      // Group Acros variants together
      if (sim.startsWith('Acros')) return 'Acros';
      // Group Monochrome variants together
      if (sim.startsWith('Monochrome')) return 'Monochrome';
      return sim;
    }).filter((sim): sim is string => !!sim));
    return ['All', ...Array.from(sims).sort()];
  }, []);

  const filteredData = useMemo(() => {
    const lowerSearch = searchTerm.toLowerCase();
    return data.filter(item => {
      const matchesSearch = 
        item.title.toLowerCase().includes(lowerSearch) || 
        item.base_film_simulation.toLowerCase().includes(lowerSearch);
      
      let matchesSim = selectedBaseSim === 'All';
      if (!matchesSim) {
        if (selectedBaseSim === 'Acros') {
          matchesSim = item.base_film_simulation.startsWith('Acros');
        } else if (selectedBaseSim === 'Monochrome') {
          matchesSim = item.base_film_simulation.startsWith('Monochrome');
        } else {
          matchesSim = item.base_film_simulation === selectedBaseSim;
        }
      }
      return matchesSearch && matchesSim;
    });
  }, [searchTerm, selectedBaseSim]);

  return (
    <div className="min-h-screen pb-20 md:pb-12">
      
      {/* Header - macOS style, responsive */}
      <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-xl border-b border-black/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-4 flex flex-col sm:flex-row gap-3 sm:gap-4 items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-3">
            <img src={fujiLogo} alt="Fujifilm Logo" className="w-20" />
            <h1 className="text-lg sm:text-xl font-semibold text-[#1d1d1f] tracking-tight">Recipes</h1>
          </div>
          
          {/* Search Bar - responsive */}
          <div className="relative w-full sm:w-72 md:w-80">
            <Search className="absolute left-3 top-2 w-4 h-4 text-[#86868b]" />
            <input 
              type="text"
              placeholder="Search"
              className="w-full pl-9 pr-4 py-1.5 text-sm bg-[#e8e8ed]/60 border-none rounded-lg focus:bg-white focus:ring-2 focus:ring-[#007aff]/30 outline-none transition-all placeholder:text-[#86868b]"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </header>

      {/* Main content with sidebar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-6 flex gap-4 lg:gap-6">
        {/* Left Sidebar - Filter (hidden on mobile and tablet portrait) */}
        <aside className="hidden lg:block w-44 xl:w-48 flex-shrink-0">
          <div className="sticky top-20">
            <h3 className="text-[12px] font-semibold text-[#86868b] uppercase tracking-wide mb-3 flex items-center">
              <SlidersHorizontal className="w-3.5 h-3.5 mr-1.5"/> Filters
            </h3>
            <div className="flex flex-col gap-1">
              {baseSimulations.map(sim => (
                <button
                  key={sim}
                  onClick={() => setSelectedBaseSim(sim)}
                  className={`px-3 py-1.5 rounded-lg text-[13px] font-medium text-left transition-all ${
                    selectedBaseSim === sim 
                      ? 'bg-[#007aff] text-white' 
                      : 'text-[#1d1d1f] hover:bg-black/5'
                  }`}
                >
                  {sim}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Mobile/Tablet filter - collapsible bottom sheet */}
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-10 safe-area-pb">
          <div className="bg-white border-t border-black/10 shadow-lg rounded-t-2xl">
            <div className="px-4 py-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[12px] font-semibold text-[#86868b] uppercase tracking-wide flex items-center">
                  <SlidersHorizontal className="w-3.5 h-3.5 mr-1.5"/> Filter by Film
                </span>
                <span className="text-[12px] text-[#007aff] font-medium">
                  {selectedBaseSim === 'All' ? 'All' : selectedBaseSim}
                </span>
              </div>
              <div className="flex gap-2 overflow-x-auto no-scrollbar py-1">
                {baseSimulations.map(sim => (
                  <button
                    key={sim}
                    onClick={() => setSelectedBaseSim(sim)}
                    className={`px-4 py-2 rounded-xl text-[14px] font-medium whitespace-nowrap transition-all ${
                      selectedBaseSim === sim 
                        ? 'bg-[#007aff] text-white shadow-sm' 
                        : 'bg-[#f5f5f7] text-[#1d1d1f] active:bg-[#e8e8ed]'
                    }`}
                  >
                    {sim}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Main Grid */}
        <main className="flex-1 min-w-0">
          <div className="mb-3 sm:mb-4 text-[13px] text-[#86868b]">
            {filteredData.length} recipes
          </div>

          {/* Responsive grid: 1 col mobile, 2 col tablet, 3 col desktop */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
          {filteredData.map((recipe, idx) => (
            <div 
              key={`${recipe.title}-${idx}`}
              onClick={() => setSelectedRecipe(recipe)}
              className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer flex flex-col"
            >
              {/* Image Area */}
              <div className="aspect-[3/2] bg-[#f5f5f7] relative overflow-hidden">
                {recipe.images && recipe.images.length > 0 ? (
                  <img 
                    src={recipe.images[0]} 
                    loading="lazy"
                    alt={recipe.title} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out" 
                  />
                ) : (
                  <div className="flex items-center justify-center h-full text-[#86868b]/50">
                    <ImageIcon className="w-12 h-12" strokeWidth={1} />
                  </div>
                )}
                {/* Badge - macOS pill style */}
                <div className="absolute top-3 left-3">
                   <span className="bg-black/60 backdrop-blur-md text-white text-[11px] font-medium px-2.5 py-1 rounded-full">
                    {recipe.base_film_simulation}
                   </span>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-4 flex flex-col flex-grow">
                <h3 className="font-semibold text-[15px] text-[#1d1d1f] leading-snug mb-3 group-hover:text-[#007aff] transition-colors">
                  {recipe.title}
                </h3>
                {/* Settings */}
                <div className="mt-auto space-y-1.5 bg-[#f5f5f7] p-3 rounded-xl">
                  {Object.entries(recipe.settings).slice(0, 3).map(([key, val]) => (
                     <div key={key} className="flex justify-between text-[13px]">
                       <span className="text-[#86868b]">{key}</span>
                       <span className="font-medium text-[#1d1d1f]">{val}</span>
                     </div>
                  ))}
                  {Object.keys(recipe.settings).length > 3 && (
                    <div className="text-[11px] text-[#007aff] pt-1 text-right">
                      +{Object.keys(recipe.settings).length - 3} more
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
          </div>
        </main>
      </div>

      {/* Detail Modal - macOS style, fully responsive */}
      {selectedRecipe && (
        <div 
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/40 backdrop-blur-sm"
          onClick={() => setSelectedRecipe(null)}
        >
          <div 
            className="bg-[#f5f5f7] w-full sm:max-w-2xl lg:max-w-5xl max-h-[95vh] sm:max-h-[90vh] overflow-hidden rounded-t-2xl sm:rounded-xl shadow-2xl flex flex-col lg:flex-row"
            onClick={e => e.stopPropagation()}
          >
            {/* Left: Settings */}
            <div className="w-full lg:w-[55%] flex flex-col max-h-[60vh] lg:max-h-[85vh] overflow-hidden order-2 lg:order-1 bg-white">
               {/* Header with close button */}
               <div className="bg-white border-b border-black/5 px-4 sm:px-5 py-3 sm:py-4">
                  <div className="flex items-center justify-between mb-2">
                    <h2 className="text-base sm:text-lg font-semibold text-[#1d1d1f] line-clamp-2 sm:truncate flex-1 mr-3">{selectedRecipe.title}</h2>
                    <button 
                      onClick={() => setSelectedRecipe(null)} 
                      className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium text-[#ff3b30] bg-[#ff3b30]/10 rounded-lg hover:bg-[#ff3b30]/20 active:bg-[#ff3b30]/30 transition-colors"
                    >
                      <X className="w-4 h-4" />
                      <span className="hidden sm:inline">Close</span>
                    </button>
                  </div>
                  <span className="inline-block text-[11px] sm:text-[12px] font-medium text-[#007aff] bg-[#007aff]/10 px-2 sm:px-2.5 py-0.5 rounded-full">
                    {selectedRecipe.base_film_simulation}
                  </span>
               </div>

               <div className="overflow-y-auto p-4 sm:p-5 flex-grow bg-[#f5f5f7]">
                 <h3 className="text-[11px] sm:text-[12px] font-semibold text-[#86868b] uppercase tracking-wide mb-2 sm:mb-3 flex items-center">
                    <SlidersHorizontal className="w-3 h-3 sm:w-3.5 sm:h-3.5 mr-1.5"/> Settings
                 </h3>
                 <div className="space-y-1.5 sm:space-y-2">
                   {Object.entries(selectedRecipe.settings).map(([key, value]) => (
                     <div key={key} className="flex items-center justify-between py-2 sm:py-2.5 px-3 bg-white rounded-lg">
                       <span className="text-[12px] sm:text-[13px] text-[#86868b]">{key}</span>
                       <span className="text-[12px] sm:text-[13px] font-medium text-[#1d1d1f]">{value}</span>
                     </div>
                   ))}
                 </div>
                 
                 <div className="mt-4 sm:mt-5">
                    <a 
                      href={selectedRecipe.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center w-full px-4 sm:px-5 py-2.5 sm:py-3 bg-[#007aff] text-white text-[13px] sm:text-[14px] font-medium rounded-lg hover:bg-[#0056b3] active:bg-[#004499] transition-colors"
                    >
                      View Source <ExternalLink className="ml-2 w-4 h-4"/>
                    </a>
                 </div>
               </div>
            </div>

            {/* Right: Images */}
            <div className="w-full lg:w-[45%] bg-[#1d1d1f] h-[35vh] sm:h-[40vh] lg:h-auto lg:max-h-[85vh] overflow-y-auto p-3 sm:p-4 order-1 lg:order-2 relative">
                {/* Close button for mobile/tablet - clearer design */}
                <button 
                  onClick={() => setSelectedRecipe(null)} 
                  className="lg:hidden absolute top-3 right-3 flex items-center gap-1.5 px-3 py-1.5 bg-white/90 hover:bg-white active:bg-white/80 rounded-full z-20 transition-colors shadow-sm"
                >
                    <X className="w-4 h-4 text-[#1d1d1f]" />
                    <span className="text-[13px] font-medium text-[#1d1d1f]">Close</span>
                </button>

                <div className="grid grid-cols-1 gap-2 sm:gap-3 pt-12 lg:pt-0">
                  {selectedRecipe.images?.slice(0, 5).map((imgUrl, i) => (
                    <img 
                      key={i}
                      src={imgUrl} 
                      alt={`Sample ${i + 1}`}
                      className="w-full rounded-lg"
                      loading="lazy"
                    />
                  ))}
                </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};