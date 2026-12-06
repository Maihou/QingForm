import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';

const noticePaths={
  'Manrope Variable':'@fontsource-variable/manrope/LICENSE',
  'QR Code':'qrcode/license',
  'DijkstraJS':'dijkstrajs/LICENSE.md',
  'gifenc':'gifenc/LICENSE.md',
  'fflate':'fflate/LICENSE'
};

export default defineConfig({
  base:'./',
  plugins:[{
    name:'qingform-third-party-notices',
    apply:'build',
    generateBundle(){
      const source=Object.entries(noticePaths).map(([name,path])=>
        `${name}\n${readFileSync(new URL('node_modules/'+path,import.meta.url),'utf8').trim()}`
      ).join('\n\n');
      this.emitFile({type:'asset',fileName:'THIRD_PARTY_NOTICES.txt',source});
    }
  }]
});
