import React from 'react'

function Money({label, value}){
  return (
    <div className="card stat">
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
    </div>
  )
}

function TopList({items}){
  if(!items || items.length===0) return <div className="card">No hay datos</div>
  return (
    <div className="card">
      <h4>Top 5 productos</h4>
      <ul className="top-list">
        {items.map((p, i)=> (
          <li key={i} className="top-item">
            <div className="prod-name">{p.nombre}</div>
            <div className="prod-meta">{p.unidades_vendidas} · ${p.ingresos_totales.toFixed(2)}</div>
            <div className="bar" style={{width: Math.min(100, (p.unidades_vendidas || 0) * 5)+'%'}} />
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function Dashboard({metrics, summary, loading}){
  if (loading) return <div className="card">Cargando métricas...</div>
  if (!metrics) return <div className="card">Ejecuta una consulta para ver el dashboard.</div>

  return (
    <div className="dashboard">
      <div className="stats-row">
        <Money label="Ventas (periodo)" value={`$${metrics.ventas_totales?.toFixed(2) || '0.00'}`} />
        <Money label="Utilidad estimada" value={`$${metrics.utilidad_total?.toFixed(2) || '0.00'}`} />
        <Money label="Órdenes" value={metrics.numero_ordenes || 0} />
        <Money label="Ticket promedio" value={`$${metrics.ticket_promedio?.toFixed(2) || '0.00'}`} />
      </div>

      <div className="main-row">
        <TopList items={metrics.top_5_productos} />
        <div className="card summary">
          <h4>Resumen</h4>
          <p>{summary || metrics.resumen_natural || '—'}</p>
          {metrics.producto_estrella && (
            <div className="star">
              ⭐ {metrics.producto_estrella.nombre} — {metrics.producto_estrella.unidades_vendidas} vendidas
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
