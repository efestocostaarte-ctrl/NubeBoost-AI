import React from 'react'

export default function TechInfo(){
  return (
    <div className="panel card">
      <h4>Info técnica</h4>
      <div style={{fontSize:13, color:'#475569', lineHeight:1.4}}>
        <p><strong>Stack:</strong> Node/Express (API Gateway), Python/FastAPI (Analytics), React + Vite (Frontend), Postgres, Redis, Docker Compose.</p>
        <p><strong>Endpoints principales:</strong>
          <br/>- Gateway: <code>http://localhost:3000</code>
          <br/>- Frontend: <code>http://localhost:5173</code>
          <br/>- Analytics: <code>http://localhost:8000/analyze</code>
        </p>
        <p><strong>QTypes heurísticos (soportados por gateway):</strong>
          <br/>marketing_ads, marketing_email, promo_performance, marketing_suggestions,
          <br/>upsell_strategies, bundling, conversion_ideas, cross_sell, pricing_recommendation,
          <br/>alerta_margen, alerta_stock, alerta_devoluciones, alerta_caida_ventas, replenishment
        </p>
        <p><strong>Variables de entorno útiles:</strong>
          <br/>- API_INTERNAL_SECRET / x-api-key (autorización interna)
          <br/>- ANALYTICS_URL (override del servicio analytics)
          <br/>- LLM_PROVIDER, OPENAI_API_KEY (enriquecimiento opcional)
        </p>
        <p><strong>Cómo probar:</strong>
          <br/>1) Ejecuta `docker-compose up -d` o arranca servicios por separado.
          <br/>2) En frontend selecciona Store ID `demo_store_hackathon` y pulsa Ejecutar.
          <br/>3) Usa Chat rápido para probar qtypes de marketing/alerta; el gateway compone respuestas heurísticas.
        </p>
        <p style={{marginTop:8, fontSize:12, color:'#64748b'}}>Última actualización: 13/03/2026</p>
      </div>
    </div>
  )
}
