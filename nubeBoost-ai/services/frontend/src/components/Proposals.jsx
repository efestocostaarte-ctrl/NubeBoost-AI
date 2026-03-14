import React from 'react'

export default function Proposals({proposals}){
  if(!proposals || proposals.length===0) return <div>No proposals</div>
  return (
    <div className="proposals">
      {proposals.map(p => (
        <div key={p.id} className="proposal card">
          <div>
            <div className="proposal-title">{p.title}</div>
            <div className="proposal-desc">{p.desc}</div>
          </div>
          <div className="proposal-actions"><button onClick={()=>alert(p.title)}>Ver</button></div>
        </div>
      ))}
    </div>
  )
}
