import React, { useEffect, useState, useMemo } from 'react';
import { fetchPrintData, calculateStats, getDepartmentUsage, getEfficiencyStats, getYearlyTrend, exportToCSV } from './services/dataService';
import { analyzePrintData } from './services/aiService';
import { PrintRecord, DashboardStats, ChartDataPoint, TrendPoint } from './services/types';
import SummaryCard from './components/SummaryCard';
import AiInsightsModal from './components/AiInsightsModal';
import { DepartmentBarChart, EfficiencyPieChart, UsageLineChart } from './components/Charts';

// Icons
const SheetIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
  </svg>
);

const PrinterIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 6.75h.75v.75h-.75v-.75zM6.75 8.25h.75v.75h-.75v-.75zM8.25 15h7.5" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 15v5.25h7.5V15m-11.25-3h15a2.25 2.25 0 002.25-2.25V7.5a2.25 2.25 0 00-2.25-2.25h-15a2.25 2.25 0 00-2.25 2.25v1.5a2.25 2.25 0 002.25 2.25z" />
  </svg>
);

const LeafIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0c0-1.077.545-2.078 1.135-2.945a21.88 21.88 0 007.243 0c.59.867 1.135 1.868 1.135 2.945a1.5 1.5 0 01-3 0 7.5 7.5 0 00-1.763-5.13 6 6 0 00-1.75 5.13z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M4.502 10.375c.57.065 1.146.12 1.722.164a22.5 22.5 0 0011.556 0c.576-.044 1.152-.099 1.722-.164a2.25 2.25 0 012.248 2.235v3.102c0 .66-.28 1.294-.766 1.739l-1.312 1.125a4.5 4.5 0 01-5.894 0l-1.312-1.125a2.592 2.592 0 00-3.39 0l-1.312 1.125a4.5 4.5 0 01-5.894 0l-1.312-1.125a2.592 2.592 0 00-.766-1.739v-3.102a2.25 2.25 0 012.248-2.235z" />
  </svg>
);

const FilterIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 01-.659 1.591l-5.432 5.432a2.25 2.25 0 00-.659 1.591v2.927a2.25 2.25 0 01-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 00-.659-1.591L3.659 7.409A2.25 2.25 0 013 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0112 3z" />
  </svg>
);

const XIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </svg>
);

const TreeIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 21v-8.25M15.75 21v-8.25M8.25 21v-8.25M3 9l9-6 9 6m-1.5 12V10.332A48.36 48.36 0 0012 9.75c-2.551 0-5.056.2-7.5.582V21M3 21h18M12 6.75h.008v.008H12V6.75z" />
  </svg>
);

const CloudIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15a4.5 4.5 0 004.5 4.5H18a3.75 3.75 0 001.332-7.257 3 3 0 00-3.758-3.848 5.25 5.25 0 00-10.233 2.33A4.502 4.502 0 002.25 15z" />
  </svg>
);

const CoinIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const DownloadIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
  </svg>
);

const SparkleIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" />
  </svg>
);

// Helper to extract year safely
const getYearFromDate = (dateStr: string): string => {
  const d = new Date(dateStr);
  if (!isNaN(d.getTime())) {
    return d.getFullYear().toString();
  }
  const match = dateStr.match(/\b(19|20)\d{2}\b/);
  return match ? match[0] : 'Unknown';
};

const App: React.FC = () => {
  const [loading, setLoading] = useState<boolean>(true);
  const [rawData, setRawData] = useState<PrintRecord[]>([]);
  
  // Filter State
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    year: 'All',
    department: 'All',
    userType: 'All'
  });

  // AI State
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiContent, setAiContent] = useState('');

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await fetchPrintData();
        setRawData(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // Filter Options (Derived from raw data)
  const filterOptions = useMemo(() => {
    const years = new Set<string>();
    const depts = new Set<string>();
    const types = new Set<string>();

    rawData.forEach(item => {
      const y = getYearFromDate(item.date);
      if(y !== 'Unknown') years.add(y);
      depts.add(item.department || 'Unknown');
      types.add(item.user_type || 'Unknown');
    });

    return {
      years: Array.from(years).sort().reverse(),
      departments: Array.from(depts).sort(),
      userTypes: Array.from(types).sort()
    };
  }, [rawData]);

  // Filtered Data Logic
  const filteredData = useMemo(() => {
    return rawData.filter(item => {
      const itemYear = getYearFromDate(item.date);
      const matchYear = filters.year === 'All' || itemYear === filters.year;
      const matchDept = filters.department === 'All' || item.department === filters.department;
      const matchType = filters.userType === 'All' || item.user_type === filters.userType;
      return matchYear && matchDept && matchType;
    });
  }, [rawData, filters]);

  // Derived Statistics (Recalculated when filteredData changes)
  const stats = useMemo(() => calculateStats(filteredData), [filteredData]);
  const deptData = useMemo(() => getDepartmentUsage(filteredData), [filteredData]);
  const effData = useMemo(() => getEfficiencyStats(filteredData), [filteredData]);
  const trendData = useMemo(() => getYearlyTrend(filteredData), [filteredData]);

  const activeFilterCount = Object.values(filters).filter(v => v !== 'All').length;

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({ year: 'All', department: 'All', userType: 'All' });
  };

  const handleExport = () => {
    exportToCSV(filteredData, `EcoPrint_Report_${new Date().toISOString().split('T')[0]}.csv`);
  };

  const handleAiAnalysis = async () => {
    setIsAiModalOpen(true);
    // Only generate if we haven't already for this session/data, 
    // or you can choose to always regenerate. 
    // Here we regenerate to ensure it matches current filters.
    setAiLoading(true);
    setAiContent('');
    
    const result = await analyzePrintData(stats, deptData, effData, trendData);
    setAiContent(result);
    setAiLoading(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 to-white">
        <div className="flex flex-col items-center gap-6 p-8 bg-white/50 backdrop-blur-xl rounded-3xl shadow-xl border border-emerald-100/50">
          <div className="w-16 h-16 border-4 border-emerald-200 border-t-emerald-500 rounded-full animate-spin shadow-lg"></div>
          <p className="text-emerald-800 font-semibold tracking-wide animate-pulse">Analyzing Usage...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen text-slate-800 pb-20">
      <AiInsightsModal 
        isOpen={isAiModalOpen} 
        onClose={() => setIsAiModalOpen(false)} 
        isLoading={aiLoading} 
        content={aiContent} 
      />

      {/* Navbar */}
      <nav className="fixed w-full top-0 z-50 bg-white/80 backdrop-blur-md border-b border-emerald-100/50 shadow-sm transition-all duration-300">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex justify-between h-20 items-center">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl text-white shadow-lg shadow-emerald-200">
                <LeafIcon className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-800 to-teal-700 tracking-tight">EcoPrint</h1>
                <p className="text-xs text-emerald-600 font-semibold tracking-wide uppercase">Analytics Dashboard</p>
              </div>
            </div>
            <div className="hidden sm:flex items-center gap-2 px-4 py-2 bg-emerald-50/50 rounded-full border border-emerald-100">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-sm text-emerald-700 font-medium">Live Data Connected</span>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 lg:px-8 mt-28 space-y-10">
        
        {/* Welcome Section & Filter Toggle */}
        <div className="flex flex-col md:flex-row justify-between items-end gap-4">
          <div>
            <h2 className="text-3xl font-bold text-slate-800">Dashboard Overview</h2>
            <p className="text-slate-500 mt-2 max-w-2xl">
              Tracking paper consumption patterns to drive sustainability and cost efficiency.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {/* AI Button */}
            <button 
              onClick={handleAiAnalysis}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium transition-all duration-200 border shadow-md bg-gradient-to-br from-teal-500 to-emerald-600 text-white border-transparent hover:shadow-lg hover:scale-105 active:scale-95 group"
            >
              <SparkleIcon className="w-5 h-5 group-hover:animate-spin-slow" />
              <span>Ask AI Analyst</span>
            </button>

            <button 
              onClick={handleExport}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium transition-all duration-200 border shadow-sm bg-white text-slate-600 border-slate-200 hover:border-emerald-300 hover:text-emerald-700"
            >
              <DownloadIcon className="w-5 h-5" />
              <span>Export CSV</span>
            </button>
            <button 
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium transition-all duration-200 border shadow-sm ${showFilters ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-600 border-slate-200 hover:border-emerald-300 hover:text-emerald-700'}`}
            >
              <FilterIcon className="w-5 h-5" />
              <span>Filter Data</span>
              {activeFilterCount > 0 && (
                <span className="ml-1 bg-white text-emerald-600 text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-sm">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Filter Panel */}
        {showFilters && (
          <div className="bg-white/80 backdrop-blur-lg border border-emerald-100/80 rounded-2xl p-6 shadow-lg animate-in fade-in slide-in-from-top-4 duration-300">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-bold text-emerald-800 uppercase tracking-wider">Filter Options</h3>
              <button onClick={clearFilters} className="text-xs text-slate-400 hover:text-emerald-600 flex items-center gap-1 transition-colors">
                <XIcon className="w-3 h-3" /> Clear All
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              
              {/* Year Filter */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-500">Year</label>
                <select 
                  value={filters.year}
                  onChange={(e) => handleFilterChange('year', e.target.value)}
                  className="w-full bg-white border border-slate-200 text-slate-700 text-sm rounded-lg focus:ring-emerald-500 focus:border-emerald-500 block p-2.5 shadow-sm outline-none"
                >
                  <option value="All">All Years</option>
                  {filterOptions.years.map(year => (
                    <option key={year} value={year}>{year}</option>
                  ))}
                </select>
              </div>

              {/* Department Filter */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-500">Department</label>
                <select 
                  value={filters.department}
                  onChange={(e) => handleFilterChange('department', e.target.value)}
                  className="w-full bg-white border border-slate-200 text-slate-700 text-sm rounded-lg focus:ring-emerald-500 focus:border-emerald-500 block p-2.5 shadow-sm outline-none"
                >
                  <option value="All">All Departments</option>
                  {filterOptions.departments.map(dept => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>
              </div>

              {/* User Type Filter */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-500">User Type</label>
                <select 
                  value={filters.userType}
                  onChange={(e) => handleFilterChange('userType', e.target.value)}
                  className="w-full bg-white border border-slate-200 text-slate-700 text-sm rounded-lg focus:ring-emerald-500 focus:border-emerald-500 block p-2.5 shadow-sm outline-none"
                >
                  <option value="All">All User Types</option>
                  {filterOptions.userTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Header Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <SummaryCard 
            title="Total Sheets Used" 
            value={stats.totalSheets.toLocaleString()} 
            subtext="Total paper consumption"
            icon={<SheetIcon />} 
          />
          <SummaryCard 
            title="Total Print Jobs" 
            value={stats.totalRequests.toLocaleString()} 
            subtext="Individual requests processed"
            icon={<PrinterIcon />} 
          />
          <SummaryCard 
            title="Sheets Saved" 
            value={stats.savedSheets.toLocaleString()} 
            subtext="Via 2-sided printing optimization"
            icon={<LeafIcon />} 
          />
        </div>

        {/* Environmental & Cost Impact Section */}
        <div>
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <span className="w-1.5 h-6 bg-emerald-500 rounded-full"></span>
            Environmental & Cost Impact
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Cost Card */}
            <div className="bg-gradient-to-br from-amber-50 to-orange-50 p-6 rounded-2xl border border-orange-100 shadow-sm flex items-center gap-4">
              <div className="p-3 bg-white rounded-xl shadow-sm text-orange-500">
                <CoinIcon className="w-8 h-8" />
              </div>
              <div>
                <p className="text-xs font-bold text-orange-600 uppercase tracking-wider">Estimated Cost</p>
                <p className="text-2xl font-bold text-slate-800">฿{stats.estimatedCost.toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 0})}</p>
                <p className="text-xs text-slate-500 mt-1">Approx. @ 0.50 THB/sheet</p>
              </div>
            </div>

            {/* Tree Card */}
            <div className="bg-gradient-to-br from-emerald-50 to-green-50 p-6 rounded-2xl border border-emerald-100 shadow-sm flex items-center gap-4">
              <div className="p-3 bg-white rounded-xl shadow-sm text-emerald-600">
                <TreeIcon className="w-8 h-8" />
              </div>
              <div>
                <p className="text-xs font-bold text-emerald-700 uppercase tracking-wider">Trees Consumed</p>
                <p className="text-2xl font-bold text-slate-800">{stats.treesConsumed.toFixed(1)} <span className="text-sm font-medium text-slate-500">trees</span></p>
                <p className="text-xs text-slate-500 mt-1">Based on global avg. paper pulp</p>
              </div>
            </div>

            {/* CO2 Card */}
            <div className="bg-gradient-to-br from-sky-50 to-blue-50 p-6 rounded-2xl border border-sky-100 shadow-sm flex items-center gap-4">
              <div className="p-3 bg-white rounded-xl shadow-sm text-sky-600">
                <CloudIcon className="w-8 h-8" />
              </div>
              <div>
                <p className="text-xs font-bold text-sky-700 uppercase tracking-wider">CO2 Emissions</p>
                <p className="text-2xl font-bold text-slate-800">{stats.co2Emitted.toFixed(1)} <span className="text-sm font-medium text-slate-500">kg</span></p>
                <p className="text-xs text-slate-500 mt-1">Production carbon footprint</p>
              </div>
            </div>

          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Trend Chart */}
          <div className="bg-white/60 backdrop-blur-xl p-8 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white lg:col-span-2 hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-shadow duration-300">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-xl font-bold text-slate-800">Yearly Paper Usage Trend</h3>
                <p className="text-sm text-slate-500 mt-1">Long-term consumption analysis based on filters</p>
              </div>
              <div className="px-3 py-1 bg-emerald-100 text-emerald-700 text-xs font-bold rounded-full uppercase tracking-wider">
                Annual View
              </div>
            </div>
            {trendData.length > 0 ? (
              <UsageLineChart data={trendData} />
            ) : (
               <div className="h-[350px] flex items-center justify-center text-slate-400">No data for selected filters</div>
            )}
          </div>

          {/* Efficiency Pie Chart */}
          <div className="bg-white/60 backdrop-blur-xl p-8 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-shadow duration-300">
             <div className="mb-6">
              <h3 className="text-xl font-bold text-slate-800">Eco-Efficiency Ratio</h3>
              <p className="text-sm text-slate-500 mt-1">Single vs. Double-sided printing</p>
            </div>
            {stats.totalRequests > 0 ? (
               <EfficiencyPieChart data={effData} />
            ) : (
               <div className="h-[320px] flex items-center justify-center text-slate-400">No data available</div>
            )}
            <div className="mt-6 p-4 bg-emerald-50/50 rounded-2xl border border-emerald-100/50 flex items-start gap-3">
              <div className="p-1.5 bg-emerald-200 rounded-full mt-0.5">
                <LeafIcon className="w-4 h-4 text-emerald-700" />
              </div>
              <p className="text-sm text-emerald-800/80 leading-relaxed">
                <span className="font-semibold">Sustainability Tip:</span> Increasing double-sided printing by 10% could save significant resources annually.
              </p>
            </div>
          </div>

          {/* Department Bar Chart */}
          <div className="bg-white/60 backdrop-blur-xl p-8 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-shadow duration-300">
            <div className="mb-6 flex justify-between items-start">
              <div>
                <h3 className="text-xl font-bold text-slate-800">Top Usage by Department</h3>
                <p className="text-sm text-slate-500 mt-1">High volume consumption areas</p>
              </div>
            </div>
            {deptData.length > 0 ? (
               <DepartmentBarChart data={deptData} />
            ) : (
               <div className="h-[320px] flex items-center justify-center text-slate-400">No data available</div>
            )}
          </div>

        </div>

        {/* Footer */}
        <footer className="py-12 border-t border-slate-200/60 mt-12">
          <div className="flex flex-col items-center justify-center text-center">
            <div className="p-2 bg-white rounded-xl shadow-sm mb-4">
              <LeafIcon className="w-5 h-5 text-emerald-500" />
            </div>
            <p className="text-slate-500 font-medium">EcoPrint Analytics</p>
            <p className="text-sm text-slate-400 mt-1">Designed for a sustainable future.</p>
          </div>
        </footer>

      </main>
    </div>
  );
};

export default App;