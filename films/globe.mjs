// Compile only the current graph's coordinates and relations into the film.
// Exclude the film itself so its insertion cannot move the application cut.
import {graphData} from '../docs/film.js'
const {relations,points,zones}=graphData()
const selected=228
// One representative per directed neighborhood pair at overview scale.
const seen=new Set()
const edges=relations.filter(({src,dst})=>{
 if(points[dst].file==='category-sphere.mp4')return false
 const key=points[src].zone+'-'+points[dst].zone
 if(src!==selected&&dst!==selected&&seen.has(key))return false
 seen.add(key)
 return true
})
console.log('namespace bloodshot.atlas_globe')
console.log('priv const SITES:u64='+points.length)
console.log('priv fn fixture() -> Rig {')
console.log('    let pts:Vec<Point>=[]')
const n=x=>Number(x).toFixed(7)
for(const {world:[x,y,z]} of [...points,...zones])console.log('    pts.push(Point {x:'+n(x)+',y:'+n(y)+',z:'+n(z)+'})')
console.log('    let arcs:Vec<u64>=['+edges.flatMap(e=>[e.src,e.dst]).join(',')+']')
console.log('    let groups:Vec<u64>=['+points.map(p=>p.zone+points.length).join(',')+']')
for(const [name,key,other] of [['inputs','dst','src'],['outputs','src','dst']]){
 const rows=edges.filter(e=>e[key]===selected).map(e=>points[e[other]].title)
 console.log('    let '+name+':Vec<str>='+JSON.stringify(rows))
}
console.log('    Rig {pts:move pts,arcs:move arcs,groups:move groups,inputs:move inputs,outputs:move outputs}\n}')
