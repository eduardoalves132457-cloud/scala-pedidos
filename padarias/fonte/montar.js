/* junta tudo em um único .html por site */
const fs=require('fs'),es=require('esbuild'),path=require('path');const FN=__dirname+'/node_modules/';
const mime={'.woff2':'font/woff2','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp'};
const b64=f=>`data:${mime[path.extname(f)]};base64,${fs.readFileSync(f).toString('base64')}`;
for(const n of process.argv.slice(2)){const d=`src/${n}/`;
 const js=es.buildSync({entryPoints:[d+'cena.js'],bundle:true,minify:true,write:false,format:'iife',target:'es2020',legalComments:'none'}).outputFiles[0].text.replace(/<\/script/g,'<\\/script');
 let css=fs.readFileSync('src/base.css','utf8')+fs.readFileSync(d+'estilo.css','utf8');css=css.replace(/url\(fonte:([^)]+)\)/g,(_,f)=>`url(${b64(FN+f)})`).replace(/url\(foto:([^)]+)\)/g,(_,f)=>`url(${b64('fotos/'+f)})`);
 let h=fs.readFileSync(d+'pagina.html','utf8').replace(/"foto:([^"]+)"/g,(_,f)=>`"${b64('fotos/'+f)}"`);
 const usadas=[...new Set([...fs.readFileSync(d+'pagina.html','utf8').matchAll(/foto:([^"]+)/g)].map(m=>m[1]))],tab=Object.fromEntries(fs.readFileSync('fotos/fotos.tsv','utf8').trim().split('\n').slice(1).map(l=>{const c=l.split('\t');return[c[0],c]}));h=h.replace('<!--creditos-->',()=>[...new Map(usadas.map(f=>[tab[f][3],`<a href="${tab[f][5]}" target="_blank" rel="noopener">${tab[f][3]}</a>`])).values()].join(', ')+'.');
 h=h.replace('<html','<!-- 3D: three.js, licença MIT, © three.js authors. Fontes: SIL Open Font License. -->\n<html');h=h.replace('<!--css-->',()=>`<style>${css}</style>`).replace('<!--js-->',()=>`<script>${js}</script>`);
 fs.mkdirSync('saida',{recursive:true});fs.writeFileSync(`saida/${n}.html`,h);console.log(n,(h.length/1e6).toFixed(2)+' MB');}
