/* Portable backup values and conservative, non-mutating merges. */
(function(root){
'use strict';
const forbidden=new Set(['__proto__','prototype','constructor']);
function valid(v,depth=0){if(depth>100)throw Error('데이터가 너무 깊어요');if(v&&typeof v==='object'){for(const k of Object.keys(v)){if(forbidden.has(k))throw Error('안전하지 않은 백업 형식이에요');valid(v[k],depth+1)}}return v}
function bytes64(u){let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)}
function un64(s){const t=atob(s),u=new Uint8Array(t.length);for(let i=0;i<t.length;i++)u[i]=t.charCodeAt(i);return u}
async function pack(v){
 if(v instanceof Blob)return {__ctwType:'Blob',type:v.type,data:bytes64(new Uint8Array(await v.arrayBuffer()))};
 if(v instanceof ArrayBuffer)return {__ctwType:'ArrayBuffer',data:bytes64(new Uint8Array(v))};
 if(ArrayBuffer.isView(v))return {__ctwType:'View',name:v.constructor.name,data:bytes64(new Uint8Array(v.buffer,v.byteOffset,v.byteLength))};
 if(v instanceof Date)return {__ctwType:'Date',data:v.toISOString()};
 if(Array.isArray(v))return Promise.all(v.map(pack));
 if(v&&typeof v==='object'){const out={};for(const k of Object.keys(v)){if(forbidden.has(k))throw Error('지원하지 않는 키');out[k]=await pack(v[k])}return out}return v;
}
function unpack(v){valid(v);if(!v||typeof v!=='object')return v;
 if(v.__ctwType){const u=v.data&&v.__ctwType!=='Date'?un64(v.data):null;
  switch(v.__ctwType){case 'Blob':return new Blob([u],{type:v.type||''});case 'ArrayBuffer':return u.buffer;case 'Date':return new Date(v.data);case 'View':{const types={Uint8Array,Uint8ClampedArray,Int8Array,Uint16Array,Int16Array,Uint32Array,Int32Array,Float32Array,Float64Array,DataView};const T=types[v.name];if(!T)throw Error('지원하지 않는 바이너리 형식');return new T(u.buffer)}default:throw Error('지원하지 않는 백업 형식')}}
 if(Array.isArray(v))return v.map(unpack);const out={};for(const k of Object.keys(v))out[k]=unpack(v[k]);return out;
}
const clone=v=>typeof structuredClone==='function'?structuredClone(v):JSON.parse(JSON.stringify(v));
function merge(current,incoming,path=''){valid(incoming);if(current===undefined)return clone(incoming);
 if((path==='dpg.c'&&current&&(current.goal||current.done?.some(Boolean)))||(path==='wish.cur'&&current?.seeds?.length)||(path==='wf.cur'&&current?.s?.length))return clone(current);
 if(Array.isArray(current)&&Array.isArray(incoming)){
  const withIds=[...current,...incoming].every(x=>x&&typeof x==='object'&&!Array.isArray(x)&&x.id!==undefined);
  if(withIds){const out=clone(current),ids=new Set(current.map(x=>String(x.id)));for(const v of incoming)if(!ids.has(String(v.id))){out.push(clone(v));ids.add(String(v.id))}return out}
  if(path==='wish.past'||path==='wf.done'){const out=clone(current),seen=new Set(current.map(v=>JSON.stringify(v)));for(const v of incoming){const key=JSON.stringify(v);if(!seen.has(key)){out.push(clone(v));seen.add(key)}}return out}
  return clone(current.length?current:incoming);
 }
 if(current&&incoming&&typeof current==='object'&&typeof incoming==='object'&&!Array.isArray(current)&&!Array.isArray(incoming)){
  const out=clone(current);for(const k of Object.keys(incoming))out[k]=merge(current[k],incoming[k],path?path+'.'+k:k);return out;
 }
 return clone(current===null||current===''?incoming:current);
}
function validateBackup(a){valid(a);if(Array.isArray(a))return a;if(!a||a.app!=='geulmoum'||!Number.isInteger(a.v)||a.v<1||a.v>3||!a.room||typeof a.room!=='object'||Array.isArray(a.room)||!Array.isArray(a.items))throw Error('지원하는 세상수집가 백업 파일이 아니에요');
 for(const k of ['photos','tracks','pls','memos','trash','links'])if(a.room[k]!==undefined&&!Array.isArray(a.room[k]))throw Error('기록 목록 형식이 맞지 않아요');
 if(a.v===3){const s=a.storage;if(!s||!s.local||!s.indexedDB)throw Error('백업 저장소가 없어요');for(const [name,store] of [['geulbodeum','m'],['cw-ufu','img']]){const db=s.indexedDB[name];if(!db||db.store!==store||!Array.isArray(db.entries))throw Error('미디어 저장소 형식이 맞지 않아요');const keys=new Set();for(const pair of db.entries){if(!Array.isArray(pair)||pair.length!==2||typeof pair[0]!=='string'||keys.has(pair[0]))throw Error('미디어 키가 잘못됐어요');keys.add(pair[0]);unpack(pair[1])}}for(const [k,v]of Object.entries(s.local))if(!/^(geulmoum\.|geulbodeum\.|cwu_)/.test(k)||typeof v!=='string')throw Error('설정 형식이 맞지 않아요')}
 return a;
}
const api={pack,unpack,merge,valid,validateBackup};root.CTWCore=api;if(typeof module!=='undefined')module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
