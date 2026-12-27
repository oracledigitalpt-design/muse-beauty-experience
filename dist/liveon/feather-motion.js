export const featherEase='cubic-bezier(.16,1,.3,1)';
export function featherToBag(source,target,reduced=false){
 if(reduced||!source||!target||!source.animate)return;
 const a=source.getBoundingClientRect(),b=target.getBoundingClientRect();
 if(!a.width||!a.height||!b.width)return;
 const node=source.cloneNode(true);node.removeAttribute('id');node.setAttribute('aria-hidden','true');
 if(source.tagName==='CANVAS')node.getContext('2d').drawImage(source,0,0);
 Object.assign(node.style,{position:'fixed',left:a.left+'px',top:a.top+'px',width:a.width+'px',height:a.height+'px',objectFit:'cover',pointerEvents:'none',zIndex:'100',borderRadius:'0',transformOrigin:'center',margin:'0'});
 document.body.append(node);
 const x=b.left+b.width/2-a.left-a.width/2,y=b.top+b.height/2-a.top-a.height/2;
 const anim=node.animate([{transform:'translate(0,0) scale(1)',opacity:.78},{transform:'translate('+x*.42+'px,'+(y*.42-35)+'px) scale(.43)',opacity:.48,offset:.55},{transform:'translate('+x+'px,'+y+'px) scale(.025)',opacity:0}],{duration:760,easing:featherEase});
 anim.finished.then(()=>node.remove(),()=>node.remove());
}