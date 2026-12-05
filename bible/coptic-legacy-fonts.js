(function(){
  "use strict";
  const matrix=window.REHLA_COPTIC_FONT_MATRIX||{};
  const grave=String.fromCharCode(96);
  const profiles={
    "coptic-copt":{map:"COPTIC",family:"Copt Legacy"},
    "coptic-new-athanasius":{map:"NEW_ATHANASIUS",family:"New Athanasius Legacy"},
    "coptic-athanasius-plain":{map:"ATHANASIUS",family:"Athanasius Plain Legacy"}
  };
  const cache=new Map();
  function profile(fontId){
    if(cache.has(fontId))return cache.get(fontId);
    const config=profiles[fontId],map=config&&matrix[config.map];
    if(!map)return null;
    const reverse=new Map();
    for(const [key,value] of Object.entries(map)){
      if(value&&value!==grave&&!reverse.has(value))reverse.set(value,key);
    }
    const sequences=[...reverse.keys()].sort((a,b)=>b.length-a.length);
    const jimkinKey=Object.keys(map).find(key=>map[key]===grave)||null;
    const result={...config,map,reverse,sequences,jimkinKey};
    cache.set(fontId,result);
    return result;
  }
  function encode(text,fontId){
    const p=profile(fontId);
    if(!p)return text;
    let output="";
    for(let i=0;i<text.length;){
      const char=String.fromCodePoint(text.codePointAt(i));
      const nextIndex=i+char.length;
      if(p.jimkinKey&&text.startsWith(char+"\u0300",i)){
        const baseKey=p.reverse.get(char);
        if(baseKey!==undefined){
          output+=p.jimkinKey+baseKey;
          i=nextIndex+1;
          continue;
        }
      }
      let match=null;
      for(const sequence of p.sequences){
        if(text.startsWith(sequence,i)){match=sequence;break;}
      }
      if(match!==null){
        output+=p.reverse.get(match);
        i+=match.length;
        continue;
      }
      output+=char;
      i+=char.length;
    }
    return output;
  }
  function decode(text,fontId){
    const p=profile(fontId);
    if(!p)return text;
    let output="";
    for(let i=0;i<text.length;i++){
      const value=p.map[text[i]];
      if(value===grave&&i+1<text.length){
        const next=p.map[text[i+1]];
        output+=(next===undefined?text[i+1]:next)+"\u0300";
        i++;
      }else{
        output+=value===undefined?text[i]:value;
      }
    }
    return output;
  }
  function paintElement(root,fontId){
    if(!root||!profile(fontId))return 0;
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
    const nodes=[];
    while(walker.nextNode()){
      const node=walker.currentNode;
      if(!node.nodeValue||!/[Ⲁ-⳿]/u.test(node.nodeValue))continue;
      if(node.parentElement&&node.parentElement.closest(".coptic-legacy-run,.reader-verse-number"))continue;
      nodes.push(node);
    }
    let painted=0;
    for(const node of nodes){
      const original=node.nodeValue;
      const converted=encode(original,fontId);
      if(converted===original)continue;
      const span=document.createElement("span");
      span.className="coptic-legacy-run";
      span.dataset.copticFont=fontId;
      span.setAttribute("aria-label",original);
      span.textContent=converted;
      node.parentNode.replaceChild(span,node);
      painted++;
    }
    root.dataset.copticLegacyPaint=fontId;
    return painted;
  }
  function textWithBreaks(node){
    if(node.nodeType===Node.TEXT_NODE)return node.nodeValue||"";
    if(node.nodeType!==Node.ELEMENT_NODE&&node.nodeType!==Node.DOCUMENT_FRAGMENT_NODE)return "";
    const text=Array.from(node.childNodes).map(textWithBreaks).join("");
    const isBlock=node.nodeType===Node.ELEMENT_NODE&&["DIV","P","LI","SECTION"].includes(node.tagName);
    return isBlock&&text&&!text.endsWith("\n")?text+"\n":text;
  }
  function handleCopy(event){
    const selection=window.getSelection();
    if(!selection||selection.isCollapsed||!event.clipboardData)return;
    const fragment=selection.getRangeAt(0).cloneContents();
    const runs=fragment.querySelectorAll?Array.from(fragment.querySelectorAll(".coptic-legacy-run")):[];
    if(runs.length){
      for(const run of runs){
        run.replaceWith(document.createTextNode(decode(run.textContent||"",run.dataset.copticFont)));
      }
      const holder=document.createElement("div");
      holder.append(fragment);
      event.clipboardData.setData("text/plain",textWithBreaks(fragment));
      event.preventDefault();
      return;
    }
    const anchorNode=selection.anchorNode,focusNode=selection.focusNode;
    const anchorElement=anchorNode&&(anchorNode.nodeType===Node.ELEMENT_NODE?anchorNode:anchorNode.parentElement);
    const focusElement=focusNode&&(focusNode.nodeType===Node.ELEMENT_NODE?focusNode:focusNode.parentElement);
    const anchor=anchorElement&&anchorElement.closest(".coptic-legacy-run");
    const focus=focusElement&&focusElement.closest(".coptic-legacy-run");
    if(anchor&&anchor===focus){
      event.clipboardData.setData("text/plain",decode(selection.toString(),anchor.dataset.copticFont));
      event.preventDefault();
    }
  }
  document.addEventListener("copy",handleCopy);
  window.RehlaCopticLegacyFonts={
    encode,
    decode,
    paintElement,
    isLegacyFont:fontId=>Boolean(profile(fontId)),
    familyFor:fontId=>profile(fontId)?.family||"",
    handleCopy
  };
})();