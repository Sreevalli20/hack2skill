/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { IndianState, RegionalZone } from '../types';
import { 
  ArrowLeft, Plus, Edit2, Trash2, Save, Undo, RefreshCw, Layers, MapPin, Sparkles, HelpCircle 
} from 'lucide-react';
import { 
  saveStateToFirestore, deleteStateFromFirestore, resetFirestoreToDefaults 
} from '../lib/statesService';
import { audioEngine } from './AudioEngine';

interface AdminPanelProps {
  states: IndianState[];
  onRefreshStates: () => void;
  onClose: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  states,
  onRefreshStates,
  onClose,
}) => {
  // Editing state
  const [editingState, setEditingState] = useState<IndianState | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedZoneFilter, setSelectedZoneFilter] = useState<string>('ALL');
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  // Form Fields State
  const [formId, setFormId] = useState('');
  const [formName, setFormName] = useState('');
  const [formCapital, setFormCapital] = useState('');
  const [formZone, setFormZone] = useState<RegionalZone>('North');
  const [formLanguages, setFormLanguages] = useState('');
  
  // Clues State (each clue category is comma or newline-separated for ease of editing)
  const [easyClues, setEasyClues] = useState('');
  const [mediumClues, setMediumClues] = useState('');
  const [hardClues, setHardClues] = useState('');
  
  const [formFunFact, setFormFunFact] = useState('');
  const [formMajorFestival, setFormMajorFestival] = useState('');
  const [formGeographicFeature, setFormGeographicFeature] = useState('');
  const [formTouristSpots, setFormTouristSpots] = useState('');

  // Setup form with a specified state or reset to blank for new entries
  const setupForm = (state: IndianState | null) => {
    if (state) {
      setEditingState(state);
      setIsAddingNew(false);
      setFormId(state.id);
      setFormName(state.name);
      setFormCapital(state.capital);
      setFormZone(state.zone);
      setFormLanguages(state.languages.join(', '));
      setEasyClues(state.clues.easy.join('\n'));
      setMediumClues(state.clues.medium.join('\n'));
      setHardClues(state.clues.hard.join('\n'));
      setFormFunFact(state.funFact);
      setFormMajorFestival(state.majorFestival);
      setFormGeographicFeature(state.chiefGeographicFeature);
      setFormTouristSpots(state.touristSpots.join(', '));
    } else {
      setEditingState(null);
      setIsAddingNew(true);
      setFormId('');
      setFormName('');
      setFormCapital('');
      setFormZone('North');
      setFormLanguages('');
      setEasyClues('');
      setMediumClues('');
      setHardClues('');
      setFormFunFact('');
      setFormMajorFestival('');
      setFormGeographicFeature('');
      setFormTouristSpots('');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formId.trim() || !formName.trim() || !formCapital.trim()) {
      audioEngine.playError();
      setStatusMsg('Error: State Abbreviation, Name, and Capital are required!');
      return;
    }

    const stateId = formId.trim().toUpperCase();
    
    // Construct state model
    const stateObj: IndianState = {
      id: stateId,
      name: formName.trim(),
      capital: formCapital.trim(),
      zone: formZone,
      languages: formLanguages.split(',').map(l => l.trim()).filter(Boolean),
      clues: {
        easy: easyClues.split('\n').map(c => c.trim()).filter(Boolean),
        medium: mediumClues.split('\n').map(c => c.trim()).filter(Boolean),
        hard: hardClues.split('\n').map(c => c.trim()).filter(Boolean),
      },
      funFact: formFunFact.trim(),
      majorFestival: formMajorFestival.trim(),
      chiefGeographicFeature: formGeographicFeature.trim(),
      touristSpots: formTouristSpots.split(',').map(s => s.trim()).filter(Boolean),
    };

    setLoading(true);
    try {
      await saveStateToFirestore(stateObj);
      audioEngine.playSuccess();
      setStatusMsg(`Successfully saved state: ${formName}`);
      onRefreshStates();
      setEditingState(null);
      setIsAddingNew(false);
    } catch (err: any) {
      console.error(err);
      audioEngine.playError();
      setStatusMsg(`Save failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (stateId: string, stateName: string) => {
    if (!window.confirm(`Are you sure you want to delete "${stateName}" from the geographic index? This cannot be undone.`)) {
      return;
    }

    setLoading(true);
    try {
      await deleteStateFromFirestore(stateId);
      audioEngine.playSuccess();
      setStatusMsg(`Successfully deleted ${stateName}`);
      onRefreshStates();
      if (editingState?.id === stateId) {
        setEditingState(null);
      }
    } catch (err: any) {
      console.error(err);
      audioEngine.playError();
      setStatusMsg(`Delete failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleResetDefaults = async () => {
    if (!window.confirm('WARNING: This will wipe all manual database overrides and restore all 28 default Indian states and standard clues. Are you sure?')) {
      return;
    }

    setLoading(true);
    try {
      await resetFirestoreToDefaults();
      audioEngine.playSuccess();
      setStatusMsg('All 28 official Indian states restored successfully!');
      onRefreshStates();
      setEditingState(null);
      setIsAddingNew(false);
    } catch (err: any) {
      console.error(err);
      audioEngine.playError();
      setStatusMsg(`Restore failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const filteredStates = states.filter((st) => {
    const matchesSearch = st.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          st.capital.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          st.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesZone = selectedZoneFilter === 'ALL' || st.zone === selectedZoneFilter;
    return matchesSearch && matchesZone;
  });

  return (
    <div 
      className="max-w-6xl mx-auto p-4 md:p-6 text-slate-800 dark:text-slate-100 flex flex-col gap-6"
      id="admin-panel-root"
    >
      {/* Admin Panel Header */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              audioEngine.playClick();
              onClose();
            }}
            className="p-2 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition cursor-pointer text-slate-550 mr-1"
            title="Return to Menu"
          >
            <ArrowLeft size={16} />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[9px] bg-indigo-600 text-white font-mono px-2 py-0.5 rounded font-extrabold tracking-wider">SECURE PORTAL</span>
              <span className="text-[9px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-mono px-2 py-0.5 rounded font-extrabold tracking-wider">FIRESTORE BACKEND</span>
            </div>
            <h2 className="text-xl md:text-2xl font-black tracking-tight dark:text-white mt-1.5 flex items-center gap-2">
              State Encyclopedia Administrator
            </h2>
          </div>
        </div>

        <div className="flex gap-2 shrink-0">
          <button
            onClick={handleResetDefaults}
            disabled={loading}
            className="px-3.5 py-2 border border-slate-200 dark:border-slate-850 hover:bg-rose-500/5 hover:border-rose-350 dark:hover:border-rose-950/20 text-xs font-bold rounded-xl text-rose-600 dark:text-rose-400 flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
            title="Restore default catalog"
          >
            <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
            Restore Defaults
          </button>

          <button
            onClick={() => {
              audioEngine.playClick();
              setupForm(null);
            }}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-505 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition shadow-sm cursor-pointer hover:-translate-y-0.5"
            id="admin-add-state-btn"
          >
            <Plus size={14} />
            Add New State
          </button>
        </div>
      </header>

      {/* Operational Feedback Line */}
      {statusMsg && (
        <div className="bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-200/50 dark:border-indigo-800/40 p-3.5 rounded-xl text-xs font-semibold flex items-center justify-between text-indigo-700 dark:text-indigo-400">
          <span className="flex items-center gap-2">
            <Sparkles size={14} className="text-indigo-500" />
            {statusMsg}
          </span>
          <button 
            onClick={() => setStatusMsg('')}
            className="text-[10px] uppercase font-bold tracking-wider hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Grid: left editor, right listing list */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: State Editor Form (only shows up when editingState is active or isAddingNew is true) */}
        {(editingState || isAddingNew) ? (
          <section className="col-span-12 lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-6 shadow-sm animate-in slide-in-from-left duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <h3 className="text-base font-black dark:text-white flex items-center gap-2">
                <Layers className="text-indigo-500" size={17} />
                {isAddingNew ? 'Register New Indian State' : `Edit: ${editingState?.name}`}
              </h3>
              <button
                onClick={() => {
                  audioEngine.playClick();
                  setEditingState(null);
                  setIsAddingNew(false);
                }}
                className="text-xs text-slate-500 hover:text-slate-850 dark:hover:text-white underline font-semibold cursor-pointer"
              >
                Cancel Form
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              {/* Core Attributes Row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    State ID (2 characters) *
                  </label>
                  <input
                    type="text"
                    required
                    disabled={!isAddingNew}
                    value={formId}
                    onChange={(e) => setFormId(e.target.value.toUpperCase().slice(0, 2))}
                    placeholder="e.g. MH"
                    className="w-full text-xs font-bold py-2.5 px-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-805 rounded-xl text-slate-800 dark:text-white disabled:opacity-50 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    State Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. Maharashtra"
                    className="w-full text-xs font-semibold py-2.5 px-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-805 rounded-xl text-slate-800 dark:text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Capital City Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formCapital}
                    onChange={(e) => setFormCapital(e.target.value)}
                    placeholder="e.g. Mumbai"
                    className="w-full text-xs font-semibold py-2.5 px-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-805 rounded-xl text-slate-800 dark:text-white focus:outline-none"
                  />
                </div>
              </div>

              {/* Zone and Language fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Regional Sector / Zone
                  </label>
                  <select
                    value={formZone}
                    onChange={(e) => setFormZone(e.target.value as RegionalZone)}
                    className="w-full text-xs font-bold py-2.5 px-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-805 rounded-xl text-slate-800 dark:text-white focus:outline-none"
                  >
                    <option value="North">North India</option>
                    <option value="South">South India</option>
                    <option value="East">East India</option>
                    <option value="West">West India</option>
                    <option value="Northeast">Northeast India</option>
                    <option value="Central">Central India</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Languages (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={formLanguages}
                    onChange={(e) => setFormLanguages(e.target.value)}
                    placeholder="e.g. Marathi, English"
                    className="w-full text-xs font-semibold py-2.5 px-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-805 rounded-xl text-slate-800 dark:text-white focus:outline-none"
                  />
                </div>
              </div>

              {/* Clues TextAreas */}
              <div className="border border-slate-100 dark:border-slate-850 p-4 rounded-2xl bg-slate-50/40 dark:bg-slate-950/20 space-y-3.5">
                <span className="block text-[10px] font-mono font-bold uppercase tracking-wider text-indigo-650 dark:text-indigo-400">
                  🧬 ROUND CLUES (one hint per line)
                </span>

                <div>
                  <label className="text-[9px] font-mono font-semibold uppercase tracking-wider text-emerald-600 block mb-1">
                    🟢 Easy Level Clues (highly recognizable, capitals, landmarks)
                  </label>
                  <textarea
                    rows={2}
                    value={easyClues}
                    onChange={(e) => setEasyClues(e.target.value)}
                    placeholder="e.g. Famous for the Taj Mahal monument in Agra."
                    className="w-full text-xs py-2 px-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-805 rounded-xl text-slate-800 dark:text-white focus:outline-none font-medium leading-relaxed"
                  />
                </div>

                <div>
                  <label className="text-[9px] font-mono font-semibold uppercase tracking-wider text-amber-600 block mb-1">
                    🟡 Medium Level Clues (cultural festivals, rivers, traits)
                  </label>
                  <textarea
                    rows={2}
                    value={mediumClues}
                    onChange={(e) => setMediumClues(e.target.value)}
                    placeholder="e.g. Cultivates massive sugarcane fields along alluvial riverbeds."
                    className="w-full text-xs py-2 px-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-805 rounded-xl text-slate-800 dark:text-white focus:outline-none font-medium leading-relaxed"
                  />
                </div>

                <div>
                  <label className="text-[9px] font-mono font-semibold uppercase tracking-wider text-rose-500 block mb-1">
                    🔴 Hard Level Clues (niche biodiversity, history, old names)
                  </label>
                  <textarea
                    rows={2}
                    value={hardClues}
                    onChange={(e) => setHardClues(e.target.value)}
                    placeholder="e.g. Ancient Buddhist rock inscriptions suggest its initial settlement."
                    className="w-full text-xs py-2 px-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-805 rounded-xl text-slate-800 dark:text-white focus:outline-none font-medium leading-relaxed"
                  />
                </div>
              </div>

              {/* Trivia Details Info */}
              <div className="space-y-3.5">
                <span className="block text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 dark:border-slate-850 pb-1">
                  📚 STUDY ENCYCLOPEDIA TRIVIA CARD
                </span>

                <div>
                  <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Fun Fact Paragraph
                  </label>
                  <textarea
                    rows={2}
                    value={formFunFact}
                    onChange={(e) => setFormFunFact(e.target.value)}
                    placeholder="e.g. This state is home to Lonar Lake, a unique hyper-saline lake formed by a meteorite..."
                    className="w-full text-xs py-2 px-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-805 rounded-xl text-slate-800 dark:text-white focus:outline-none leading-relaxed"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 block mb-1">
                      Major Festival
                    </label>
                    <input
                      type="text"
                      value={formMajorFestival}
                      onChange={(e) => setFormMajorFestival(e.target.value)}
                      placeholder="e.g. Ganesh Chaturthi"
                      className="w-full text-xs font-semibold py-2.5 px-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-805 rounded-xl text-slate-800 dark:text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 block mb-1">
                      Chief Geographic Feature
                    </label>
                    <input
                      type="text"
                      value={formGeographicFeature}
                      onChange={(e) => setFormGeographicFeature(e.target.value)}
                      placeholder="e.g. Western Ghats Mountain Fortresses"
                      className="w-full text-xs font-semibold py-2.5 px-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-805 rounded-xl text-slate-800 dark:text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Tourist Sights (comma-separated list)
                  </label>
                  <input
                    type="text"
                    value={formTouristSpots}
                    onChange={(e) => setFormTouristSpots(e.target.value)}
                    placeholder="e.g. Gateway of India, Lonavala Sights, Shirdi Shrine"
                    className="w-full text-xs font-semibold py-2.5 px-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-805 rounded-xl text-slate-800 dark:text-white focus:outline-none"
                  />
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="flex gap-2 justify-end pt-4 border-t border-slate-100 dark:border-slate-850">
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    setEditingState(null);
                    setIsAddingNew(false);
                  }}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold rounded-xl text-slate-600 dark:text-slate-400 transition cursor-pointer"
                >
                  Discard Changes
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-505 text-white text-xs font-extrabold rounded-xl flex items-center gap-1.5 transition shadow-md shadow-indigo-600/10 cursor-pointer disabled:opacity-50"
                  id="admin-save-state-btn"
                >
                  <Save size={13} />
                  {loading ? 'Uploading...' : 'Save State Document'}
                </button>
              </div>
            </form>
          </section>
        ) : (
          /* LEFT COLUMN EMPTY / GUIDE INFO (when editor form is not active) */
          <section className="col-span-12 lg:col-span-4 bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl space-y-5 text-left shadow-inner flex flex-col justify-center h-fit">
            <div className="h-12 w-12 bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 rounded-2xl flex items-center justify-center font-bold">
              <MapPin size={22} />
            </div>

            <div className="space-y-2">
              <h3 className="text-base font-extrabold dark:text-white">Formulator Workspace</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Choose any Indian state from the search index on the right side to examine or alter its details. 
                You can add custom territories dynamically, rewrite its historical clue texts, or specify niche geographic facts instantly.
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-2xl p-4 space-y-2.5">
              <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold text-amber-600">
                <HelpCircle size={13} />
                <span>HOW TO ADD:</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-normal font-medium">
                Click <b>"Add New State"</b> in the top section. You can declare a unique two-letter abbreviation (e.g. <b>"DL"</b> for Delhi), then provide custom clues and save them directly to Google Firestore.
              </p>
            </div>
          </section>
        )}

        {/* RIGHT COLUMN: State Listing & Filtering Index */}
        <section className={`col-span-12 ${(editingState || isAddingNew) ? 'lg:col-span-5' : 'lg:col-span-8'} bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 flex flex-col gap-4 shadow-sm`}>
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
              State Record Index ({filteredStates.length} listed)
            </h3>
          </div>

          {/* Filtering and Query Form Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="relative">
              <input
                type="text"
                placeholder="Search state name or ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-xs py-2.5 px-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-805 rounded-xl focus:outline-none focus:border-indigo-500 dark:text-white"
              />
            </div>

            <div>
              <select
                value={selectedZoneFilter}
                onChange={(e) => setSelectedZoneFilter(e.target.value)}
                className="w-full text-xs py-2.5 px-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl focus:outline-none dark:text-white font-bold"
              >
                <option value="ALL">All Regional Zones</option>
                <option value="North">North India</option>
                <option value="South">South India</option>
                <option value="East">East India</option>
                <option value="West">West India</option>
                <option value="Northeast">Northeast India</option>
                <option value="Central">Central India</option>
              </select>
            </div>
          </div>

          <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
            {filteredStates.length === 0 ? (
              <div className="py-12 text-center text-slate-400 dark:text-slate-555">
                <p className="text-sm font-bold">No registered states found</p>
                <p className="text-xs mt-1">Try relaxing filters or add a new entry.</p>
              </div>
            ) : (
              filteredStates.map((st) => (
                <div
                  key={st.id}
                  className="bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-805 hover:border-slate-300 dark:hover:border-slate-700 rounded-2xl p-4 flex items-center justify-between gap-4 transition duration-150"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-xs font-black bg-indigo-50 dark:bg-indigo-950/80 border border-indigo-200 dark:border-indigo-800 text-indigo-650 dark:text-indigo-400 px-2 py-0.5 rounded-lg">
                        {st.id}
                      </span>
                      <h4 className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                        {st.name}
                      </h4>
                      <span className="text-[9px] font-mono font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide bg-white dark:bg-slate-900 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-800">
                        {st.zone}
                      </span>
                    </div>

                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                      Capital: <b className="font-semibold text-slate-700 dark:text-slate-300">{st.capital}</b> |
                      Languages: <span className="italic">{st.languages.join(', ') || 'None stated'}</span>
                    </p>

                    <div className="flex gap-2 text-[9px] font-mono text-slate-400 font-semibold items-center">
                      <span>Clues:</span>
                      <span className="text-emerald-600 dark:text-emerald-400">🟢 {st.clues.easy.length}</span> / 
                      <span className="text-amber-500">🟡 {st.clues.medium.length}</span> / 
                      <span className="text-rose-500">🔴 {st.clues.hard.length}</span>
                    </div>
                  </div>

                  <div className="flex gap-1.5 shrink-0">
                    <button
                      onClick={() => {
                        audioEngine.playClick();
                        setupForm(st);
                      }}
                      className="p-2 border border-slate-200 dark:border-slate-750 hover:bg-white dark:hover:bg-slate-800 rounded-xl text-slate-500 dark:text-slate-400 hover:text-indigo-600 transition cursor-pointer"
                      title="Edit State"
                    >
                      <Edit2 size={13} />
                    </button>
                    <button
                      onClick={() => handleDelete(st.id, st.name)}
                      className="p-2 border border-slate-200 dark:border-slate-750 hover:bg-rose-500/[0.05] hover:border-rose-300 rounded-xl text-slate-400 hover:text-rose-600 transition cursor-pointer"
                      title="Delete State"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

      </div>
    </div>
  );
};
