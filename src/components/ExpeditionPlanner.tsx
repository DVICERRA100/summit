import { useState, useEffect, useCallback } from 'react'
import { X, ChevronLeft, ChevronRight, Route as RouteIcon, Calendar, Backpack, Cloud, Shield, FileDown, Plus, Trash2, Check, Download, Save } from 'lucide-react'
import { Mountain } from '../data/mountains'
import { Route, ItineraryDay, GearItem, EmergencyContact, ExpeditionPlan } from '../types/expedition'
import { getRoutesForMountain, GEAR_TEMPLATES } from '../data/expeditionData'
import { fetchWeatherForecast, DailyForecast, getWeatherEmoji } from '../utils/weather'
import { saveExpedition, loadExpedition, exportGPX } from '../utils/expeditionStorage'

interface ExpeditionPlannerProps {
  mountain: Mountain
  onClose: () => void
  onSaveDraft?: (plan: ExpeditionPlan) => void
}

const STEPS = [
  { label: 'Route', icon: RouteIcon },
  { label: 'Itinerary', icon: Calendar },
  { label: 'Gear', icon: Backpack },
  { label: 'Weather', icon: Cloud },
  { label: 'Safety', icon: Shield },
  { label: 'Review', icon: FileDown },
]

function generateId(): string {
  return Math.random().toString(36).substring(2, 10)
}

export function ExpeditionPlanner({ mountain, onClose, onSaveDraft }: ExpeditionPlannerProps) {
  const [step, setStep] = useState(0)
  const routes = getRoutesForMountain(mountain.id, mountain.name, mountain.lat, mountain.lng, mountain.elevation)

  // ── Plan State ──────────────────────────────────
  const [selectedRoute, setSelectedRoute] = useState<Route | null>(null)
  const [itinerary, setItinerary] = useState<ItineraryDay[]>([])
  const [gear, setGear] = useState<GearItem[]>([])
  const [contacts, setContacts] = useState<EmergencyContact[]>([])
  const [hazardNotes, setHazardNotes] = useState('')
  const [weather, setWeather] = useState<DailyForecast[]>([])
  const [weatherLoading, setWeatherLoading] = useState(false)
  const [weatherError, setWeatherError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  // ── Load Saved Plan ─────────────────────────────
  useEffect(() => {
    const existing = loadExpedition(mountain.id)
    if (existing) {
      if (existing.route) setSelectedRoute(existing.route)
      if (existing.itinerary?.length) setItinerary(existing.itinerary)
      if (existing.gear?.length) setGear(existing.gear)
      if (existing.emergencyContacts?.length) setContacts(existing.emergencyContacts)
      if (existing.hazardNotes) setHazardNotes(existing.hazardNotes)
    } else {
      // Default: select first route
      setSelectedRoute(routes[0])
      // Default itinerary based on route
      setItinerary([
        { day: 1, title: 'Approach', startLocation: 'Trailhead', endLocation: 'High Camp', startElevation: routes[0]?.waypoints[0]?.elevation || 0, endElevation: routes[0]?.waypoints[Math.min(1, routes[0]?.waypoints.length - 1)]?.elevation || 0, startTime: '06:00', endTime: '14:00', notes: '' },
        { day: 2, title: 'Summit Push', startLocation: 'High Camp', endLocation: 'Summit', startElevation: routes[0]?.waypoints[Math.min(1, routes[0]?.waypoints.length - 1)]?.elevation || 0, endElevation: routes[0]?.waypoints[routes[0]?.waypoints.length - 1]?.elevation || 0, startTime: '01:00', endTime: '12:00', notes: '' },
      ])
      // Default gear: alpine template
      setGear(GEAR_TEMPLATES[0].items.map(item => ({ ...item, checked: true })))
    }
  }, [mountain.id, routes])

  // ── Fetch Weather ───────────────────────────────
  useEffect(() => {
    if (step === 3) {
      setWeatherLoading(true)
      setWeatherError(null)
      fetchWeatherForecast(mountain.lat, mountain.lng).then(data => {
        if (data.error) setWeatherError(data.error)
        else setWeather(data.daily)
        setWeatherLoading(false)
      })
    }
  }, [step, mountain.lat, mountain.lng])

  // ── Build Plan Object ──────────────────────────
  const buildPlan = useCallback((): ExpeditionPlan => ({
    id: `${mountain.id}-${Date.now()}`,
    mountainId: mountain.id,
    mountainName: mountain.name,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    route: selectedRoute,
    itinerary,
    gear,
    emergencyContacts: contacts,
    permits: [],
    hazardNotes,
  }), [mountain, selectedRoute, itinerary, gear, contacts, hazardNotes])

  const handleSave = () => {
    const plan = buildPlan()
    saveExpedition(plan)
    onSaveDraft?.(plan)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleExportGPX = () => {
    exportGPX(buildPlan())
  }

  // ── Itinerary Helpers ──────────────────────────
  const addDay = () => {
    setItinerary(prev => [...prev, {
      day: prev.length + 1,
      title: `Day ${prev.length + 1}`,
      startLocation: '',
      endLocation: '',
      startElevation: 0,
      endElevation: 0,
      startTime: '06:00',
      endTime: '14:00',
      notes: '',
    }])
  }

  const removeDay = (idx: number) => {
    setItinerary(prev => prev.filter((_, i) => i !== idx).map((d, i) => ({ ...d, day: i + 1 })))
  }

  const updateDay = (idx: number, field: keyof ItineraryDay, value: string | number) => {
    setItinerary(prev => prev.map((d, i) => i === idx ? { ...d, [field]: value } : d))
  }

  // ── Gear Helpers ───────────────────────────────
  const toggleGearItem = (id: string) => {
    setGear(prev => prev.map(g => g.id === id ? { ...g, checked: !g.checked } : g))
  }

  const addCustomGear = () => {
    setGear(prev => [...prev, {
      id: generateId(),
      name: 'New Item',
      category: 'Essentials',
      weight: 0,
      checked: true,
    }])
  }

  const updateGearName = (id: string, name: string) => {
    setGear(prev => prev.map(g => g.id === id ? { ...g, name } : g))
  }

  const removeGearItem = (id: string) => {
    setGear(prev => prev.filter(g => g.id !== id))
  }

  const applyTemplate = (templateId: string) => {
    const template = GEAR_TEMPLATES.find(t => t.id === templateId)
    if (template) {
      setGear(template.items.map(item => ({ ...item, checked: true })))
    }
  }

  // ── Contact Helpers ────────────────────────────
  const addContact = () => {
    setContacts(prev => [...prev, { id: generateId(), name: '', phone: '', role: '' }])
  }

  const updateContact = (id: string, field: keyof EmergencyContact, value: string) => {
    setContacts(prev => prev.map(c => c.id === id ? { ...c, [field]: value } : c))
  }

  const removeContact = (id: string) => {
    setContacts(prev => prev.filter(c => c.id !== id))
  }

  // ── Weight Calculation ─────────────────────────
  const totalWeight = gear.filter(g => g.checked).reduce((sum, g) => sum + g.weight, 0)
  const totalWeightLbs = (totalWeight / 16).toFixed(1)

  // ═══════════════════════════════════════════════
  // RENDER
  // ═══════════════════════════════════════════════

  return (
    <div className="absolute inset-0 z-[200] flex items-center justify-center glass-overlay p-0 sm:p-4 pointer-events-auto text-white">
      <div className="glass-heavy glass-highlight w-full sm:max-w-3xl h-full sm:h-auto sm:max-h-[90vh] rounded-none sm:rounded-3xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">

        {/* ── Header ─────────────────────────────── */}
        <div className="px-4 sm:px-6 pt-6 sm:pt-5 pb-4 border-b border-white/[0.06]">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-blue-400 font-bold">Expedition Planner</p>
              <h2 className="text-xl sm:text-2xl font-black text-white leading-tight mt-1">{mountain.name}</h2>
              <p className="text-xs text-slate-500 font-mono mt-0.5">{mountain.elevation.toLocaleString()} ft · {mountain.range}</p>
            </div>
            <button onClick={onClose} className="p-2 glass-btn rounded-full text-slate-400 hover:text-white">
              <X size={18} />
            </button>
          </div>

          {/* Step Indicator */}
          <div className="flex gap-1">
            {STEPS.map((s, i) => (
              <button
                key={s.label}
                onClick={() => setStep(i)}
                className={`flex-1 flex flex-col sm:flex-row items-center gap-1 py-2 px-1 rounded-xl text-[9px] sm:text-[10px] font-bold uppercase tracking-wider transition-all ${
                  i === step
                    ? 'glass-btn !border-blue-500/40 text-blue-400'
                    : i < step
                      ? 'glass-subtle text-emerald-400'
                      : 'text-slate-500 hover:text-slate-300 border border-transparent'
                }`}
              >
                <s.icon size={14} />
                <span className="hidden sm:inline">{s.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* ── Body ───────────────────────────────── */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">

          {/* STEP 0: Route Selection */}
          {step === 0 && (
            <div className="flex flex-col gap-3">
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-400 mb-2">Select Route</h3>
              {routes.map(route => (
                <button
                  key={route.id}
                  onClick={() => setSelectedRoute(route)}
                  className={`text-left p-4 rounded-2xl transition-all ${
                    selectedRoute?.id === route.id
                      ? 'glass !border-blue-500/50'
                      : 'glass-subtle hover:!border-slate-500/40'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h4 className="font-bold text-white">{route.name}</h4>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">{route.description}</p>
                    </div>
                    {selectedRoute?.id === route.id && (
                      <div className="ml-3 p-1.5 bg-blue-500 rounded-full">
                        <Check size={12} />
                      </div>
                    )}
                  </div>
                  <div className="flex gap-4 mt-3 text-[10px] font-mono text-slate-500">
                    <span>📏 {route.distance}</span>
                    <span>⬆️ {route.elevationGain}</span>
                    <span>⏱️ {route.estimatedTime}</span>
                    <span className={`font-bold ${
                      route.difficulty === 'Extreme' ? 'text-red-400' :
                      route.difficulty === 'Difficult' ? 'text-amber-400' :
                      route.difficulty === 'Moderate' ? 'text-yellow-400' : 'text-emerald-400'
                    }`}>{route.difficulty}</span>
                  </div>
                </button>
              ))}

              {selectedRoute && selectedRoute.waypoints.length > 0 && (
                <div className="mt-4 glass-subtle rounded-2xl p-4">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Waypoints</h4>
                  <div className="flex flex-col gap-2">
                    {selectedRoute.waypoints.map((wp, i) => (
                      <div key={i} className="flex items-center gap-3 text-xs">
                        <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${
                          wp.type === 'summit' ? 'bg-violet-500' :
                          wp.type === 'camp' ? 'bg-emerald-500' :
                          wp.type === 'hazard' ? 'bg-red-500' :
                          wp.type === 'trailhead' ? 'bg-blue-500' : 'bg-slate-500'
                        }`} />
                        <span className="text-slate-300 flex-1">{wp.name}</span>
                        <span className="text-slate-500 font-mono">{wp.elevation.toLocaleString()} ft</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 1: Itinerary Builder */}
          {step === 1 && (
            <div className="flex flex-col gap-3">
              <div className="flex justify-between items-center mb-2">
                <h3 className="text-sm font-black uppercase tracking-wider text-slate-400">Itinerary</h3>
                <button onClick={addDay} className="flex items-center gap-1.5 text-xs font-bold text-blue-400 hover:text-blue-300 transition-colors glass-btn px-3 py-1.5 rounded-xl">
                  <Plus size={14} /> Add Day
                </button>
              </div>

              {itinerary.map((day, idx) => (
                <div key={idx} className="glass-subtle rounded-2xl p-4">
                  <div className="flex justify-between items-center mb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-lg">DAY {day.day}</span>
                      <input
                        value={day.title}
                        onChange={e => updateDay(idx, 'title', e.target.value)}
                        className="bg-transparent text-white font-bold text-sm outline-none border-b border-transparent focus:border-blue-500 transition-colors"
                      />
                    </div>
                    {itinerary.length > 1 && (
                      <button onClick={() => removeDay(idx)} className="text-slate-600 hover:text-red-400 transition-colors">
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[9px] text-slate-500 font-mono uppercase">Start Location</label>
                      <input value={day.startLocation} onChange={e => updateDay(idx, 'startLocation', e.target.value)}
                        className="w-full glass-input text-slate-300 text-xs p-2 rounded-lg outline-none" />
                    </div>
                    <div>
                      <label className="text-[9px] text-slate-500 font-mono uppercase">End Location</label>
                      <input value={day.endLocation} onChange={e => updateDay(idx, 'endLocation', e.target.value)}
                        className="w-full glass-input text-slate-300 text-xs p-2 rounded-lg outline-none" />
                    </div>
                    <div>
                      <label className="text-[9px] text-slate-500 font-mono uppercase">Start Time</label>
                      <input type="time" value={day.startTime} onChange={e => updateDay(idx, 'startTime', e.target.value)}
                        className="w-full glass-input text-slate-300 text-xs p-2 rounded-lg outline-none" />
                    </div>
                    <div>
                      <label className="text-[9px] text-slate-500 font-mono uppercase">End Time</label>
                      <input type="time" value={day.endTime} onChange={e => updateDay(idx, 'endTime', e.target.value)}
                        className="w-full glass-input text-slate-300 text-xs p-2 rounded-lg outline-none" />
                    </div>
                    <div>
                      <label className="text-[9px] text-slate-500 font-mono uppercase">Start Elev (ft)</label>
                      <input type="number" value={day.startElevation} onChange={e => updateDay(idx, 'startElevation', parseInt(e.target.value) || 0)}
                        className="w-full glass-input text-slate-300 text-xs p-2 rounded-lg outline-none" />
                    </div>
                    <div>
                      <label className="text-[9px] text-slate-500 font-mono uppercase">End Elev (ft)</label>
                      <input type="number" value={day.endElevation} onChange={e => updateDay(idx, 'endElevation', parseInt(e.target.value) || 0)}
                        className="w-full glass-input text-slate-300 text-xs p-2 rounded-lg outline-none" />
                    </div>
                  </div>
                  <div className="mt-3">
                    <label className="text-[9px] text-slate-500 font-mono uppercase">Notes</label>
                    <textarea value={day.notes} onChange={e => updateDay(idx, 'notes', e.target.value)} rows={2}
                      className="w-full glass-input text-slate-300 text-xs p-2 rounded-lg outline-none resize-none" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* STEP 2: Gear Checklist */}
          {step === 2 && (
            <div className="flex flex-col gap-4">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-black uppercase tracking-wider text-slate-400">Gear Checklist</h3>
                <span className="text-xs font-mono text-slate-500">{totalWeightLbs} lbs total</span>
              </div>

              {/* Template Selector */}
              <div className="flex gap-2">
                {GEAR_TEMPLATES.map(t => (
                  <button
                    key={t.id}
                    onClick={() => applyTemplate(t.id)}
                    className="flex-1 py-2 text-[10px] font-bold uppercase tracking-wider rounded-xl glass-btn text-slate-400 hover:text-slate-200"
                  >
                    {t.name}
                  </button>
                ))}
              </div>

              {/* Grouped by Category */}
              {(['Essentials', 'Clothing', 'Safety', 'Camping', 'Nutrition'] as const).map(category => {
                const items = gear.filter(g => g.category === category)
                if (items.length === 0) return null
                return (
                  <div key={category}>
                    <h4 className="text-[10px] font-black uppercase tracking-[0.15em] text-slate-500 mb-2">{category}</h4>
                    <div className="flex flex-col gap-1">
                      {items.map(item => (
                        <div key={item.id} className="flex items-center gap-2 glass-subtle rounded-xl px-3 py-2 group">
                          <button onClick={() => toggleGearItem(item.id)}
                            className={`w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                              item.checked ? 'bg-emerald-500 border-emerald-400' : 'border-slate-600 hover:border-slate-400'
                            }`}
                          >
                            {item.checked && <Check size={12} />}
                          </button>
                          <input value={item.name} onChange={e => updateGearName(item.id, e.target.value)}
                            className={`flex-1 bg-transparent text-xs outline-none ${item.checked ? 'text-slate-200' : 'text-slate-500 line-through'}`} />
                          <span className="text-[10px] text-slate-600 font-mono">{(item.weight / 16).toFixed(1)} lb</span>
                          <button onClick={() => removeGearItem(item.id)} className="opacity-0 group-hover:opacity-100 text-slate-600 hover:text-red-400 transition-all">
                            <Trash2 size={12} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )
              })}

              <button onClick={addCustomGear} className="flex items-center gap-1.5 text-xs font-bold text-blue-400 hover:text-blue-300 glass-btn px-3 py-2 rounded-xl self-start">
                <Plus size={14} /> Add Custom Item
              </button>
            </div>
          )}

          {/* STEP 3: Weather */}
          {step === 3 && (
            <div className="flex flex-col gap-4">
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-400">7-Day Weather Forecast</h3>
              <p className="text-[10px] text-slate-500 font-mono -mt-2">Data from Open-Meteo for {mountain.lat.toFixed(2)}°, {mountain.lng.toFixed(2)}°</p>

              {weatherLoading ? (
                <div className="flex items-center justify-center py-16">
                  <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                </div>
              ) : weatherError ? (
                <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-4 text-center">
                  <p className="text-red-400 text-sm font-bold">Unable to fetch weather</p>
                  <p className="text-red-300/60 text-xs mt-1">{weatherError}</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {weather.map((day, i) => {
                    const date = new Date(day.date + 'T12:00:00')
                    const dayName = i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : date.toLocaleDateString('en-US', { weekday: 'short' })
                    return (
                      <div key={day.date} className="glass-subtle rounded-2xl p-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="text-xs font-bold text-white">{dayName}</p>
                            <p className="text-[10px] text-slate-500 font-mono">{date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</p>
                          </div>
                          <span className="text-2xl">{getWeatherEmoji(day.weatherCode)}</span>
                        </div>
                        <p className="text-[10px] text-slate-400 mt-1">{day.weatherDescription}</p>
                        <div className="flex gap-3 mt-3 text-[10px] font-mono text-slate-500">
                          <span>🌡️ {day.tempMin}°/{day.tempMax}°F</span>
                          <span>💨 {day.windSpeedMax} mph</span>
                          <span>💧 {day.precipitationSum}"</span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {/* STEP 4: Safety & Emergency */}
          {step === 4 && (
            <div className="flex flex-col gap-4">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-black uppercase tracking-wider text-slate-400">Safety & Emergency</h3>
                <button onClick={addContact} className="flex items-center gap-1.5 text-xs font-bold text-blue-400 hover:text-blue-300 glass-btn px-3 py-1.5 rounded-xl">
                  <Plus size={14} /> Add Contact
                </button>
              </div>

              {/* Emergency Contacts */}
              {contacts.length > 0 ? (
                <div className="flex flex-col gap-2">
                  {contacts.map(contact => (
                    <div key={contact.id} className="glass-subtle rounded-2xl p-4">
                      <div className="grid grid-cols-3 gap-3">
                        <div>
                          <label className="text-[9px] text-slate-500 font-mono uppercase">Name</label>
                          <input value={contact.name} onChange={e => updateContact(contact.id, 'name', e.target.value)}
                            placeholder="John Doe"
                            className="w-full glass-input text-slate-300 text-xs p-2 rounded-lg outline-none" />
                        </div>
                        <div>
                          <label className="text-[9px] text-slate-500 font-mono uppercase">Phone</label>
                          <input value={contact.phone} onChange={e => updateContact(contact.id, 'phone', e.target.value)}
                            placeholder="555-0123"
                            className="w-full glass-input text-slate-300 text-xs p-2 rounded-lg outline-none" />
                        </div>
                        <div className="flex gap-2">
                          <div className="flex-1">
                            <label className="text-[9px] text-slate-500 font-mono uppercase">Role</label>
                            <input value={contact.role} onChange={e => updateContact(contact.id, 'role', e.target.value)}
                              placeholder="Climbing Partner"
                              className="w-full glass-input text-slate-300 text-xs p-2 rounded-lg outline-none" />
                          </div>
                          <button onClick={() => removeContact(contact.id)} className="self-end p-2 text-slate-600 hover:text-red-400 transition-colors">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-slate-600 text-xs">
                  <Shield size={24} className="mx-auto mb-2 opacity-50" />
                  No emergency contacts yet. Add one above.
                </div>
              )}

              {/* Hazard Notes */}
              <div>
                <h4 className="text-[10px] font-black uppercase tracking-[0.15em] text-slate-500 mb-2">Hazard Notes & Permits</h4>
                <textarea
                  value={hazardNotes}
                  onChange={e => setHazardNotes(e.target.value)}
                  rows={4}
                  placeholder="Note any known hazards, permit requirements, special considerations..."
                  className="w-full glass-input text-slate-300 text-xs p-3 rounded-2xl outline-none resize-none"
                />
              </div>
            </div>
          )}

          {/* STEP 5: Review & Export */}
          {step === 5 && (
            <div className="flex flex-col gap-5">
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-400">Expedition Summary</h3>

              {/* Route Summary */}
              {selectedRoute && (
                <div className="glass-subtle rounded-2xl p-4">
                  <h4 className="text-[10px] font-black uppercase tracking-[0.15em] text-blue-400 mb-2">Route</h4>
                  <p className="text-sm font-bold text-white">{selectedRoute.name}</p>
                  <div className="flex gap-4 mt-2 text-[10px] font-mono text-slate-500">
                    <span>📏 {selectedRoute.distance}</span>
                    <span>⬆️ {selectedRoute.elevationGain}</span>
                    <span>⏱️ {selectedRoute.estimatedTime}</span>
                  </div>
                </div>
              )}

              {/* Itinerary Summary */}
              <div className="glass-subtle rounded-2xl p-4">
                <h4 className="text-[10px] font-black uppercase tracking-[0.15em] text-emerald-400 mb-2">Itinerary ({itinerary.length} days)</h4>
                {itinerary.map(day => (
                  <div key={day.day} className="flex items-center gap-3 text-xs py-1.5 border-b border-slate-700/20 last:border-0">
                    <span className="text-[10px] font-black text-slate-500 w-12">Day {day.day}</span>
                    <span className="text-slate-300 flex-1">{day.title}</span>
                    <span className="text-slate-500 font-mono">{day.startTime}-{day.endTime}</span>
                  </div>
                ))}
              </div>

              {/* Gear Summary */}
              <div className="glass-subtle rounded-2xl p-4">
                <h4 className="text-[10px] font-black uppercase tracking-[0.15em] text-amber-400 mb-2">
                  Gear ({gear.filter(g => g.checked).length} items · {totalWeightLbs} lbs)
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {gear.filter(g => g.checked).slice(0, 12).map(g => (
                    <span key={g.id} className="text-[10px] bg-slate-700/50 text-slate-300 px-2 py-0.5 rounded-lg">{g.name}</span>
                  ))}
                  {gear.filter(g => g.checked).length > 12 && (
                    <span className="text-[10px] text-slate-500 px-2 py-0.5">+{gear.filter(g => g.checked).length - 12} more</span>
                  )}
                </div>
              </div>

              {/* Contacts Summary */}
              {contacts.length > 0 && (
                <div className="glass-subtle rounded-2xl p-4">
                  <h4 className="text-[10px] font-black uppercase tracking-[0.15em] text-red-400 mb-2">Emergency Contacts</h4>
                  {contacts.map(c => (
                    <div key={c.id} className="text-xs text-slate-300 py-1">{c.name} — {c.phone} ({c.role})</div>
                  ))}
                </div>
              )}

              {/* Export Buttons */}
              <div className="flex gap-3">
                <button onClick={handleSave} className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-all ${
                  saved ? 'bg-emerald-600 text-white' : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/40 hover:scale-[1.02]'
                }`}>
                  {saved ? <><Check size={16} /> Saved!</> : <><Save size={16} /> Save Plan</>}
                </button>
                <button onClick={handleExportGPX} className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold glass-btn text-white hover:scale-[1.02]">
                  <Download size={16} /> Export GPX
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ── Footer Navigation ──────────────────── */}
        <div className="px-4 sm:px-6 py-4 border-t border-white/[0.06] flex justify-between items-center">
          <button
            onClick={() => setStep(s => Math.max(0, s - 1))}
            disabled={step === 0}
            className="flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft size={16} /> Back
          </button>

          <span className="text-[10px] text-slate-600 font-mono">Step {step + 1} of {STEPS.length}</span>

          <button
            onClick={() => setStep(s => Math.min(STEPS.length - 1, s + 1))}
            disabled={step === STEPS.length - 1}
            className="flex items-center gap-1.5 text-xs font-bold text-blue-400 hover:text-blue-300 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            Next <ChevronRight size={16} />
          </button>
        </div>

      </div>
    </div>
  )
}
