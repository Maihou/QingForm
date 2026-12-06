import {defineConfig,devices} from '@playwright/test';
import {existsSync} from 'node:fs';

const chrome='C:/Program Files/Google/Chrome/Application/chrome.exe';
const executablePath=process.env.QINGFORM_BROWSER_PATH||(process.platform==='win32'&&existsSync(chrome)?chrome:undefined);
const testPort=process.env.QINGFORM_CROSS_BROWSER?4319:4318;
const baseURL=`http://127.0.0.1:${testPort}`;
export default defineConfig({
  testDir:'./tests/browser', workers:2, timeout:70_000,
  use:{baseURL,launchOptions:{executablePath},trace:'retain-on-failure'},
  projects:process.env.QINGFORM_CROSS_BROWSER?[
    {name:'firefox',use:{...devices['Desktop Firefox'],launchOptions:{}}},
    {name:'webkit',use:{...devices['Desktop Safari'],launchOptions:{}}}
  ]:[
    {name:'desktop',use:{...devices['Desktop Chrome'],viewport:{width:1366,height:900}}},
    {name:'mobile',use:{...devices['Pixel 7'],viewport:{width:390,height:844},reducedMotion:'reduce'}}
  ],
  webServer:{command:`node ./node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port ${testPort} --strictPort`,url:baseURL,reuseExistingServer:!process.env.CI,timeout:25_000}
});
