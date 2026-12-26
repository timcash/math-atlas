// Run with Node from the repository root. These are also the public deep links.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {sources,chapters,clipFor} from '../docs/film.js'
const native=readFileSync('src/examples.blood','utf8').split('pub fn clip_title')[0]
const edges=[...native.matchAll(/=>\[(\d[\d,]+)\]/g)].map(m=>m[1].split(',').map(Number))
const {slides}=JSON.parse(readFileSync('docs/joints.json','utf8'))
assert.deepEqual(edges,sources)
assert.equal(sources.length,chapters.length)
sources.forEach(([primary,...ids],i)=>{
  assert.equal(primary+1,chapters[i][0])
  for(const id of [primary,...ids]){
    assert.ok(slides[id].text[2])
    assert.equal(clipFor(id),i)
  }
})
console.log(sources.length,'chapters connected to',sources.flat().length,'lessons')
