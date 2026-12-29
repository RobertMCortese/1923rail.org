const{chromium}=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright');
const src=require('fs').readFileSync('/work/shot.js','utf8');
