import ModelSelector from '../components/ModelSelector/ModelSelector'
import PreferencePanel from '../components/PreferencePanel/PreferencePanel'
import { usePreferenceStore } from '../stores/preferenceStore'
import { useEffect } from 'react'

export default function Preferences() {
  const { preferences, updatePreference, fetchPreferences } = usePreferenceStore()

  useEffect(() => {
    fetchPreferences()
  }, [])
  return (
    <div className="preferences-page animate-fade-in">
      <div className="page-header">
        <h1>Preferences</h1>
      </div>
      <div className="preferences-layout">
        <section className="pref-section">
          <h2>AI Model</h2>
          <ModelSelector 
            selected={preferences.user_llm_model} 
            onChange={(val) => updatePreference('user_llm_model', val)} 
          />
        </section>
        <section className="pref-section">
          <h2>Settings</h2>
          <PreferencePanel />
        </section>
      </div>
    </div>
  )
}
