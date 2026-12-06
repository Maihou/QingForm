import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import { list } from 'postcss';

const at=relative=>fileURLToPath(new URL(relative,import.meta.url));
const logical={
  'margin-inline':['margin-left','margin-right'],
  'margin-inline-start':['margin-left'],
  'padding-inline':['padding-left','padding-right'],
  'padding-block':['padding-top','padding-bottom'],
  'border-block':['border-top','border-bottom']
};

function baselineDeclarations() {
  return {
    postcssPlugin:'qingform-chrome61-css',
    Once(root) {
      root.walkDecls(decl=>{
        const {prop,value}=decl;
        const fallback=(property,replacement)=>decl.cloneBefore({prop:property,value:replacement});
        if (['gap','row-gap','column-gap'].includes(prop)) fallback('grid-'+prop,value);
        if (/\b\d*\.?\d+(?:dvh|svh|lvh)\b/.test(value)) fallback(prop,value.replace(/(\d)(?:dvh|svh|lvh)\b/g,'$1vh'));
        if (logical[prop]) {
          const values=list.space(value);
          logical[prop].forEach((side,index)=>fallback(side,prop==='border-block'?value:values[index]||values[0]));
        }
        if (prop==='inset'&&value==='0') for (const side of ['top','right','bottom','left']) fallback(side,'0');
        if (prop==='place-items'||prop==='place-content') {
          const kind=prop.slice(6),values=list.space(value);
          fallback('align-'+kind,values[0]);
          fallback('justify-'+kind,values[1]||values[0]);
        }
        if (prop==='overflow-x'&&value==='clip') fallback(prop,'hidden');
      });
    }
  };
}

const notices={
  'QR Code':'qrcode/license',
  DijkstraJS:'dijkstrajs/LICENSE.md',
  gifenc:'gifenc/LICENSE.md'
};

export default defineConfig({
  root:at('../'),
  base:'./',
  publicDir:false,
  resolve:{alias:[{find:/^\.\/platform\.mjs$/,replacement:at('platform.mjs')}]},
  css:{postcss:{plugins:[baselineDeclarations()]}},
  plugins:[{
    name:'qingform-minitool-shell',
    enforce:'pre',
    resolveId(id){if(id==='@fontsource-variable/manrope') return '\0minitool-system-font';},
    load(id){if(id==='\0minitool-system-font') return '';},
    generateBundle(){
      this.emitFile({type:'asset',fileName:'index.html',source:readFileSync(at('index.html'))});
      this.emitFile({type:'asset',fileName:'critical/q-icon.svg',source:readFileSync(at('../assets/q-icon.svg'))});
      const licenses={};
      for(const [name,path] of Object.entries(notices))licenses[name]=readFileSync(at('../node_modules/'+path),'utf8').trim();
      this.emitFile({type:'asset',fileName:'licenses.json',source:JSON.stringify(licenses,null,2)});
    }
  }],
  build:{
    target:['es2017','chrome61'],
    cssTarget:'chrome61',
    outDir:at('../dist-minitool/site'),
    emptyOutDir:true,
    sourcemap:false,
    assetsInlineLimit:0,
    modulePreload:false,
    cssCodeSplit:false,
    rollupOptions:{
      input:at('main.mjs'),
      output:{
        format:'iife',
        inlineDynamicImports:true,
        entryFileNames:'app.js',
        assetFileNames:asset=>asset.names.some(name=>name.endsWith('.css'))?'style.css':'critical/[name]-[hash][extname]'
      }
    }
  }
});
