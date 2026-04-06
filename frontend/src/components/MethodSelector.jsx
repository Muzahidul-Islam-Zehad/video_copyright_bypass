import React from 'react';
import { Settings, Shield, Wand2 } from 'lucide-react';

const optionsList = [
  { id: 'audio_pitch', label: 'Audio Pitch Shift', desc: 'Slightly shift pitch to dodge audio fingerprinting' },
  { id: 'audio_speed', label: 'Audio Speed Change', desc: 'Speed up playback by a tiny fraction (e.g. 1.03x)' },
  { id: 'audio_noise', label: 'Audio Noise + EQ', desc: 'Add subtle low level white noise and compression' },
  { id: 'video_grain', label: 'Video Grain', desc: 'Add light film grain/texture overlay' },
  { id: 'video_color', label: 'Video Color Grading', desc: 'Slight brightness, contrast & saturation tweaks' },
  { id: 'video_crop', label: 'Video Crop & Shift', desc: 'Shift frame boundaries slightly' }
];

export default function MethodSelector({ methods, setMethods, strengths, setStrengths }) {

  const toggleMethod = (id) => {
    setMethods(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const changeStrength = (id, val) => {
    setStrengths(prev => ({ ...prev, [id]: val }));
  };

  const setRecommended = () => {
    setMethods({
      audio_pitch: true, audio_speed: true, audio_noise: true,
      video_grain: true, video_color: true, video_crop: true
    });
    setStrengths({
      audio_pitch: 'low', audio_speed: 'low', audio_noise: 'low',
      video_grain: 'low', video_color: 'medium', video_crop: 'medium'
    });
  };

  const setRandom = () => {
    const randomPick = {};
    optionsList.forEach(opt => randomPick[opt.id] = Math.random() > 0.4);
    setMethods(randomPick);
  };

  return (
    <div className="bg-gray-800 p-6 rounded-lg shadow-md border border-gray-700 mt-6 text-sm">
      <h2 className="text-xl font-bold mb-4 flex items-center"><Settings className="mr-2"/> Evasion Options</h2>
      
      <div className="flex gap-3 mb-6">
        <button onClick={setRecommended} className="bg-green-700 hover:bg-green-600 text-white px-3 py-2 rounded flex items-center"><Shield className="mr-2 h-4 w-4"/> Recommended Safe Mix</button>
        <button onClick={setRandom} className="bg-purple-700 hover:bg-purple-600 text-white px-3 py-2 rounded flex items-center"><Wand2 className="mr-2 h-4 w-4"/> Randomize All</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {optionsList.map(opt => (
          <div key={opt.id} className="bg-gray-900 p-4 border border-gray-700 rounded-lg flex flex-col justify-between">
            <div className="flex items-start mb-2">
              <input
                type="checkbox"
                id={opt.id}
                checked={!!methods[opt.id]}
                onChange={() => toggleMethod(opt.id)}
                className="mt-1 border-gray-700 rounded bg-gray-800 focus:ring-blue-500 mr-3 accent-blue-600 w-4 h-4 cursor-pointer"
              />
              <label htmlFor={opt.id} className="text-white font-medium cursor-pointer">
                {opt.label}
                <div className="text-gray-400 text-xs font-normal leading-tight mt-1">{opt.desc}</div>
              </label>
            </div>
            
            {methods[opt.id] && (
              <select 
                value={strengths[opt.id] || 'low'}
                onChange={(e) => changeStrength(opt.id, e.target.value)}
                className="ml-7 mt-2 bg-gray-700 text-gray-200 border-gray-600 rounded text-xs px-2 py-1 max-w-[120px]"
              >
                <option value="low">Strength: Low</option>
                <option value="medium">Strength: Medium</option>
                <option value="high">Strength: High</option>
              </select>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
