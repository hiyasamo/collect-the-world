/* 1) 문법 점검: index.html 안의 스크립트와 모든 .js 파일이 자바스크립트로 읽히는지 */
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT=path.resolve(__dirname,'..');
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?(['node_modules','.git','tests'].includes(e.name)?[]:walk(path.join(d,e.name))):e.name.endsWith('.js')?[path.join(d,e.name)]:[]);
test('index.html 안의 스크립트',()=>{const html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');const re=/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g;let m,i=0;
  while((m=re.exec(html))){i++;assert.doesNotThrow(()=>new vm.Script(m[1],{filename:'index.html#script'+i}),'index.html '+i+'번째 스크립트')}assert.ok(i>0)});
test('모든 .js 파일',()=>{const files=walk(ROOT);assert.ok(files.length>10);for(const f of files){const code=fs.readFileSync(f,'utf8');assert.doesNotThrow(()=>new vm.Script(code,{filename:f}),path.relative(ROOT,f))}});
test('번역 사전이 제대로 읽혀요',()=>{for(const lang of ['en','ja']){const code=fs.readFileSync(path.join(ROOT,'i18n',lang+'.js'),'utf8');const w={};new vm.Script(code).runInNewContext({window:w,CTWDICT:undefined});const d=(w.CTWDICT||{})[lang]||{};const n=Object.keys(d).length;assert.ok(n>500,lang+' 사전이 너무 작아요 ('+n+')');for(const [k,v] of Object.entries(d))assert.strictEqual(typeof v,'string',lang+': "'+k+'" 번역이 글자가 아니에요')}});
test('index.html에서 부르는 파일이 다 있어요',()=>{const html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');const re=/(?:src|href)="((?:app-improvements|diary-design|i18n|room\d+t?|assets)\/[^"?#]+)/g;let m;const miss=[];while((m=re.exec(html))){if(!fs.existsSync(path.join(ROOT,m[1])))miss.push(m[1])}assert.deepStrictEqual(miss,[])});
