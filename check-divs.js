const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

let divCount = 0;
let lines = html.split('\n');
for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const opens = (line.match(/<div\b/gi) || []).length;
    const closes = (line.match(/<\/div>/gi) || []).length;
    divCount += opens;
    divCount -= closes;
    if (divCount < 0) {
        console.log(`Mismatch on line ${i+1}: Negative count!`);
    }
}
console.log(`Final div count: ${divCount}`);
