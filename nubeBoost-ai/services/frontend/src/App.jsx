import React, { useState, useMemo } from 'react'
import axios from 'axios'
import Dashboard from './components/Dashboard'
import Proposals from './components/Proposals'
import Chat from './components/Chat'
import TechInfo from './components/TechInfo'

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3000'

export default function App(){
  const [storeId, setStoreId] = useState(localStorage.getItem('nb_store') || 'demo_store_hackathon')
  const [apiKey, setApiKey] = useState(localStorage.getItem('nb_apikey') || '')
  const [query, setQuery] = useState('resumen_semanal')
  const [loading, setLoading] = useState(false)
  const [response, setResponse] = useState(null)

  const saveConfig = ()=>{
    localStorage.setItem('nb_store', storeId)
    localStorage.setItem('nb_apikey', apiKey)
  }

  const fetchMetrics = async ()=>{
    setLoading(true)
    try{
      const headers = apiKey ? { 'x-api-key': apiKey } : {}
      const r = await axios.post(`${API_BASE}/analyze`, { store_id: storeId, query_type: query }, { headers })
      // API returns { metrics, summary }
      setResponse(r.data)
    }catch(e){
      setResponse({ error: e.message || String(e) })
    }
    setLoading(false)
  }

  // Generate lightweight proposals client-side based on metrics
  const proposals = useMemo(()=>{
    const m = response && response.metrics
    const list = []
    // Pre-cargadas
    list.push({ id: 'p_welcome', title: 'Optimiza tu ficha', desc: 'Agrega descripciones y mejores imágenes para productos con bajo desempeño.' })
    list.push({ id: 'p_mail', title: 'Campaña de recuperación', desc: 'Enviar campaña a clientes que no compran hace 60 días.' })
    if (m){
      if (m.producto_estrella){
        list.unshift({ id: 'p_promote_star', title: `Promocionar ${m.producto_estrella.nombre}`, desc: `Tu producto estrella vendió ${m.producto_estrella.unidades_vendidas} unidades. Considera destacar en la home.` })
      }
      if (m.producto_menor_margen && ((m.producto_menor_margen.margen_porcentaje || 0) < 5)){
        // placeholder: podríamos sugerir revisar precios/costos
        list.push({ id: 'p_review_margin', title: 'Revisar márgenes', desc: 'Algunos productos tienen margen bajo; revisa precios y costos.' })
      }
    }
    return list
  }, [response])

  // small helper to derive display metrics
  const metrics = response ? response.metrics : null

  return (
    <div className="container layout">
      <header className="topbar">
        <h1>NubeBoost</h1>
        <div className="top-actions">Dashboard · Inteligencia de ventas</div>
      </header>

      <aside className="sidebar">
        <div className="panel">
          <h3>Configuración</h3>
          <label>Store ID</label>
          <input value={storeId} onChange={e=>setStoreId(e.target.value)} />
          <label>API Key</label>
          <input value={apiKey} onChange={e=>setApiKey(e.target.value)} />
          <label>Consulta</label>
          <select value={query} onChange={e=>setQuery(e.target.value)}>
            <option value="producto_mas_vendido">Producto más vendido</option>
            <option value="mayor_margen">Mayor margen</option>
            <option value="ventas_totales">Ventas totales</option>
            <option value="resumen_semanal">Resumen semanal</option>
          </select>
          <div className="actions">
            <button onClick={()=>{ saveConfig(); fetchMetrics(); }} disabled={loading}>{loading ? 'Cargando...' : 'Ejecutar'}</button>
          </div>
        </div>

        <div className="panel small">
          <h4>Propuestas rápidas</h4>
          <Proposals proposals={proposals} />
        </div>

        <div className="panel small">
          <h4>Chat rápido</h4>
          <Chat storeId={storeId} apiKey={apiKey} />
        </div>

        <div className="panel small">
          <TechInfo />
        </div>
      </aside>

      <main className="main">
        <Dashboard metrics={metrics} summary={response && response.summary} loading={loading} />
      </main>
    </div>
  )
}
