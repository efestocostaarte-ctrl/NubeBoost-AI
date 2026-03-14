import React, { useState } from 'react'
import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3000'

const PRESET = [
  { id: 'q1', text: '¿Cuál fue mi producto más vendido la última semana?', qtype: 'producto_mas_vendido' },
  { id: 'q2', text: '¿Qué producto tiene mayor margen?', qtype: 'mayor_margen' },
  { id: 'q3', text: '¿Cuáles son mis ventas totales en 7 días?', qtype: 'ventas_totales' },
  { id: 'q4', text: 'Resume la semana en pocas líneas', qtype: 'resumen_semanal' },
  { id: 'q5', text: '¿Qué producto debo promocionar?', qtype: 'promocionar_producto' },
  { id: 'q6', text: '¿Hay productos con margen negativo?', qtype: 'alerta_margen' },
  { id: 'q7', text: 'Recomienda 3 acciones para aumentar ventas', qtype: 'marketing_suggestions' },
  { id: 'q8', text: '¿Qué categoría vende mejor?', qtype: 'ventas_por_categoria' },
  { id: 'q9', text: 'Top 5 productos del mes', qtype: 'producto_mas_vendido' },
  { id: 'q10', text: '¿Qué clientes compran más veces?', qtype: 'top_clientes' },
  { id: 'q11', text: 'Sugerencias para una campaña de email', qtype: 'marketing_email' },
  { id: 'q12', text: 'Ideas para anuncios en redes sociales', qtype: 'marketing_ads' },
  { id: 'q13', text: '¿Qué productos están bajos de stock?', qtype: 'alerta_stock' },
  { id: 'q14', text: 'Productos con alta tasa de devoluciones', qtype: 'alerta_devoluciones' },
  { id: 'q15', text: '¿Cómo mejorar el ticket promedio?', qtype: 'upsell_strategies' },
  { id: 'q16', text: 'Recomienda bundles para vender más', qtype: 'bundling' },
  { id: 'q17', text: '¿Hay caídas de ventas recientes (alerta)?', qtype: 'alerta_caida_ventas' },
  { id: 'q18', text: '¿Qué productos tienen mayor margen por unidad?', qtype: 'mayor_margen' },
  { id: 'q19', text: 'Recomienda precios para mejorar margen', qtype: 'pricing_recommendation' },
  { id: 'q20', text: '¿Qué promociones funcionaron mejor?', qtype: 'promo_performance' },
  { id: 'q21', text: 'Ideas de cross-sell para mi producto estrella', qtype: 'cross_sell' },
  { id: 'q22', text: 'Segmentos de clientes con mayor LTV', qtype: 'customer_segments' },
  { id: 'q23', text: '¿Cómo reducir churn de clientes?', qtype: 'churn_reduction' },
  { id: 'q24', text: 'Sugerencias para descuentos sin afectar margen', qtype: 'discount_strategy' },
  { id: 'q25', text: 'Tendencias estacionales relevantes', qtype: 'seasonal_trends' },
  { id: 'q26', text: '¿Qué productos debo reabastecer primero?', qtype: 'replenishment' },
  { id: 'q27', text: 'Alertas de margen bajo (mensual)', qtype: 'alerta_margen' },
  { id: 'q28', text: 'Recomienda 3 ideas para aumentar conversión en la web', qtype: 'conversion_ideas' },
  { id: 'q29', text: 'Resumen ejecutivo para mi equipo', qtype: 'resumen_semanal' },
  { id: 'q30', text: 'Pregunta personalizada...', qtype: 'custom' }
]

export default function Chat({storeId, apiKey}){
  const [loading, setLoading] = useState(false)
  const [messages, setMessages] = useState([])

  const ask = async (preset)=>{
    setLoading(true)
    const headers = apiKey ? { 'x-api-key': apiKey } : {}
    // show user message
    setMessages(m=>[...m, { from: 'user', text: preset.text }])
    try{
      const qtype = preset.qtype || 'resumen_semanal'
      const body = { store_id: storeId, query_type: qtype, question: preset.text }
      const r = await axios.post(`${API_BASE}/chat`, body, { headers })
      const summary = r.data && r.data.summary ? r.data.summary : JSON.stringify(r.data)
      setMessages(m=>[...m, { from: 'user', text: preset.text }, { from: 'bot', text: summary }])
    }catch(e){
      setMessages(m=>[...m, { from: 'bot', text: 'Error: ' + (e.message || String(e)) }])
    }
    setLoading(false)
  }

  return (
    <div className="chat">
      <div className="preset-list">
        {PRESET.map(p => (
          <button key={p.id} className="preset" onClick={()=>ask(p)} disabled={loading}>{p.text}</button>
        ))}
      </div>
      <div className="chat-window">
        {messages.length===0 && <div className="hint">Haz click en una pregunta para obtener respuesta rápida</div>}
        {messages.map((m,i)=>(
          <div key={i} className={`msg ${m.from}`}>
            {m.from === 'bot' && <div className="avatar bot">NB</div>}
            <div className="msg-text">{m.text}</div>
            {m.from === 'user' && <div className="avatar user">TU</div>}
          </div>
        ))}
      </div>
    </div>
  )
}
