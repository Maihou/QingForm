export const miniToolBuild=false;

export function readStored(key) {
  return localStorage.getItem(key);
}

export function writeStored(key,data) {
  localStorage.setItem(key,data);
}

export function copyToClipboard(text) {
  if (!navigator.clipboard) throw Error('剪贴板不可用');
  return navigator.clipboard.writeText(text);
}

export function saveMedia(blob,name) {
  const link=document.createElement('a');
  const url=URL.createObjectURL(blob);
  link.href=url;link.download=name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30_000);
}

export const preparePlatform=undefined;
export const shareMedia=undefined;
export const canShareMedia=undefined;
export const waitForStorage=undefined;
