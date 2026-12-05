import React from 'react';
import { Search, RotateCcw, MapPin, Tag } from 'lucide-react';

export interface FilterState {
  search: string;
  type: string; // 'all' | 'missing' | 'found'
  gender: string; // 'all' | 'Male' | 'Female' | 'Other'
  status: string; // 'all' | 'Missing' | 'Found' | 'Reunited' | 'Closed'
  ageCategory: string; // 'all' | 'child' | 'teen' | 'adult' | 'elderly'
  location: string;
}

interface SearchFiltersProps {
  filters: FilterState;
  onFilterChange: (filters: Partial<FilterState>) => void;
  onReset: () => void;
  totalResults: number;
}

export const SearchFilters: React.FC<SearchFiltersProps> = ({
  filters,
  onFilterChange,
  onReset,
  totalResults,
}) => {
  const isFiltered =
    Boolean(filters.search) ||
    filters.type !== 'all' ||
    filters.gender !== 'all' ||
    filters.status !== 'all' ||
    filters.ageCategory !== 'all' ||
    Boolean(filters.location);

  return (
    <div className="surface-card mb-7 rounded-[22px] border border-slate-200/80 bg-white p-4 shadow-sm sm:p-6">
      {/* Top Main Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search by name, clothing, landmark, or other details..."
            value={filters.search}
            onChange={(e) => onFilterChange({ search: e.target.value })}
            className="w-full pl-10 pr-4 py-3 bg-slate-50/80 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all"
          />
        </div>

        <div className="relative sm:w-64">
          <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Filter by city or area..."
            value={filters.location}
            onChange={(e) => onFilterChange({ location: e.target.value })}
            className="w-full pl-10 pr-4 py-3 bg-slate-50/80 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all"
          />
        </div>
      </div>

      {/* Report Type Tabs */}
      <div className="flex flex-wrap items-center gap-2 mb-5 pb-5 border-b border-slate-100">
        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider mr-1 flex items-center gap-1">
          <Tag className="w-3.5 h-3.5" /> Type:
        </span>
        <button
          onClick={() => onFilterChange({ type: 'all' })}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            filters.type === 'all'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          All reports
        </button>
        <button
          onClick={() => onFilterChange({ type: 'missing' })}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            filters.type === 'missing'
              ? 'bg-rose-600 text-white shadow-xs'
              : 'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200'
          }`}
        >
          Missing people
        </button>
        <button
          onClick={() => onFilterChange({ type: 'found' })}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            filters.type === 'found'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200'
          }`}
        >
          Found people
        </button>
      </div>

      {/* Dropdown Filters Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        {/* Status */}
        <div>
          <label className="block text-slate-600 font-bold mb-1">Report status</label>
          <select
            value={filters.status}
            onChange={(e) => onFilterChange({ status: e.target.value })}
          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-medium focus:outline-hidden focus:border-blue-600"
          >
            <option value="all">All statuses</option>
            <option value="Missing">Missing</option>
            <option value="Found">Found</option>
            <option value="Reunited">Reunited</option>
            <option value="Closed">Closed</option>
          </select>
        </div>

        {/* Gender */}
        <div>
          <label className="block text-slate-600 font-bold mb-1">Gender</label>
          <select
            value={filters.gender}
            onChange={(e) => onFilterChange({ gender: e.target.value })}
          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-medium focus:outline-hidden focus:border-blue-600"
          >
            <option value="all">All genders</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
        </div>

        {/* Age Category */}
        <div>
          <label className="block text-slate-600 font-bold mb-1">Age group</label>
          <select
            value={filters.ageCategory}
            onChange={(e) => onFilterChange({ ageCategory: e.target.value })}
          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-medium focus:outline-hidden focus:border-blue-600"
          >
            <option value="all">All ages</option>
            <option value="child">Children (ages 0–12)</option>
            <option value="teen">Teens (ages 13–17)</option>
            <option value="adult">Adults (ages 18–59)</option>
            <option value="elderly">Older adults (ages 60+)</option>
          </select>
        </div>

        {/* Results count & Clear */}
        <div className="flex flex-col justify-end">
          {isFiltered ? (
            <button
              onClick={onReset}
              className="w-full p-2.5 bg-rose-50 text-rose-700 border border-rose-200 rounded-xl font-bold hover:bg-rose-100 flex items-center justify-center gap-1 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Clear filters</span>
            </button>
          ) : (
            <div className="p-2 bg-slate-100 text-slate-600 rounded-lg text-center font-semibold text-xs">
              Showing {totalResults} reports
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
