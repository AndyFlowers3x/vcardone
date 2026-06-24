const fs = require('fs');
const jsdom = require("jsdom");
const { JSDOM } = jsdom;

const html = fs.readFileSync('index.html', 'utf8');

const virtualConsole = new jsdom.VirtualConsole();
virtualConsole.on("error", (err) => {
  console.error("DOM Error:", err);
});
virtualConsole.on("jsdomError", (err) => {
  console.error("JSDOM Error:", err);
});


const dom = new JSDOM(html, { 
    runScripts: "dangerously", 
    resources: "usable",
    virtualConsole 
});

dom.window.addEventListener('load', () => {
    console.log("Window loaded");
    try {
        const appJS = fs.readFileSync('app.js', 'utf8');
        dom.window.eval(appJS);
        
        const event = new dom.window.Event('DOMContentLoaded');
        dom.window.document.dispatchEvent(event);
        
        console.log("DOMContentLoaded dispatched.");
        console.log("sec-photo classes before click:", dom.window.document.getElementById('sec-photo').className);
        
        dom.window.document.querySelector('.sidebar-item[data-sec="sec-photo"]').click();
        
        const sec = dom.window.document.getElementById('sec-photo');
        const style = dom.window.getComputedStyle(sec);
        console.log("sec-photo classes after click:", sec.className);
        console.log("sec-photo display:", style.display);
        console.log("sec-photo html length:", sec.innerHTML.length);
    } catch(e) {
        console.error("Execution error:", e);
    }
});
