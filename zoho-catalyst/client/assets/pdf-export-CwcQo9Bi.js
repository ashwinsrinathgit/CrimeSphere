import{c as f}from"./index-EVSbGmLF.js";const b=[["path",{d:"M12 8V4H8",key:"hb8ula"}],["rect",{width:"16",height:"12",x:"4",y:"8",rx:"2",key:"enze0r"}],["path",{d:"M2 14h2",key:"vft8re"}],["path",{d:"M20 14h2",key:"4cs60a"}],["path",{d:"M15 13v2",key:"1xurst"}],["path",{d:"M9 13v2",key:"rq6x2g"}]],T=f("bot",b);const j=[["path",{d:"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z",key:"1oefj6"}],["path",{d:"M14 2v5a1 1 0 0 0 1 1h5",key:"wfsgrz"}],["path",{d:"M12 18v-6",key:"17g6i2"}],["path",{d:"m9 15 3 3 3-3",key:"1npd3o"}]],x=f("file-down",j);function i(n){return n.replace(/\\/g,"\\\\").replace(/\(/g,"\\(").replace(/\)/g,"\\)").replace(/[^\x20-\x7E]/g," ")}function y(n,c=92){const r=n.split(/\s+/),s=[];let e="";for(const o of r){const t=e?`${e} ${o}`:o;t.length>c?(e&&s.push(e),e=o):e=t}return e&&s.push(e),s}function $(n,c,r){const s=[c,`Generated: ${new Date().toLocaleString("en-IN")}`,"",...r.split(`
`).flatMap(a=>y(a||" "))].slice(0,58),e=["BT","/F1 16 Tf","50 790 Td",`(${i(s[0]??c)}) Tj`,"/F1 10 Tf","0 -24 Td",...s.slice(1).flatMap(a=>[`(${i(a)}) Tj`,"0 -14 Td"]),"ET"].join(`
`),o=[`1 0 obj
<< /Type /Catalog /Pages 2 0 R >>
endobj
`,`2 0 obj
<< /Type /Pages /Kids [3 0 R] /Count 1 >>
endobj
`,`3 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>
endobj
`,`4 0 obj
<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>
endobj
`,`5 0 obj
<< /Length ${e.length} >>
stream
${e}
endstream
endobj
`];let t=`%PDF-1.4
`;const p=[0];for(const a of o)p.push(t.length),t+=a;const h=t.length;t+=`xref
0 ${o.length+1}
0000000000 65535 f 
`,t+=p.slice(1).map(a=>`${a.toString().padStart(10,"0")} 00000 n 
`).join(""),t+=`trailer
<< /Size ${o.length+1} /Root 1 0 R >>
startxref
${h}
%%EOF`;const g=new Blob([t],{type:"application/pdf"}),l=URL.createObjectURL(g),d=document.createElement("a");d.href=l,d.download=n.endsWith(".pdf")?n:`${n}.pdf`,d.click(),URL.revokeObjectURL(l)}export{T as B,x as F,$ as d};
