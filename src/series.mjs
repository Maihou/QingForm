import { palette, render } from '../engine/render.mjs';
import { svgDocument } from '../engine/render-v2.mjs';

export const wallpaperSizes={
  phone:[['9:16',1080,1920],['9:20',1080,2400]],
  desktop:[['16:9',1920,1080],['16:10',1920,1200],['超宽屏',2560,1080]]
};

export function wallpaperColors(identity) {
  const {family,bg}=palette(identity);
  return [['原作背景',bg],...family===6
    ?[['深松绿','#182a25'],['午夜紫','#242437'],['深陶棕','#342622']]
    :[['暖白','#f7f4ec'],['薄荷雾','#edf6ed'],['淡鸢尾','#f4edf9']]];
}

export function renderSeries({identity,format,seriesState,state,wallpapers}) {
  const artwork=render(identity,{format,state:format==='master'||!seriesState?null:state});
  if (!Object.prototype.hasOwnProperty.call(wallpaperSizes,format)) return artwork;
  const {size=0,bg=0}=wallpapers[format];
  if (!size&&!bg) return artwork;
  const options=wallpaperSizes[format];
  const [,w,h]=options[size], [,baseW,baseH]=options[0];
  const color=wallpaperColors(identity)[bg][1];
  // Keep the versioned artwork's foreground and safe area. Adapt only the output sheet.
  const foreground=artwork.replace(/^<svg[^>]*><rect[^>]*\/>|<\/svg>$/g,'');
  const x=Math.round((w-baseW)*.64), y=Math.round((h-baseH)*(format==='phone'?.615:.5));
  return svgDocument(w,h,`<rect width="${w}" height="${h}" fill="${color}"/><g transform="translate(${x} ${y})">${foreground}</g>`);
}
