// Partition the whole transcript so the last phrase never becomes a one-word
// orphan. Prefer punctuation and preserve the full timing of a math token.
export function captionPages(tokens) {
  const n=tokens.length;
  if (n<4) return [{start:0,end:n}];
  const cost=Array(n+1).fill(Infinity), next=[];
  cost[n]=0;
  for(let i=n-4;i>=0;i--) {
    for(let j=i+4;j<=Math.min(n,i+9);j++) {
      const last=tokens[j-1].show;
      const penalty=/[.?!]$/.test(last)?0:/[,;:]$/.test(last)?2:5;
      const internal=tokens.slice(i,j-1).filter(t=>/[.?!]$/.test(t.show)).length;
      const total=cost[j]+penalty+internal*3+(j-i-6.5)**2*.32;
      if(total<cost[i]) { cost[i]=total; next[i]=j; }
    }
  }
  const pages=[];
  for(let i=0;i<n;i=next[i]) pages.push({start:i,end:next[i]});
  return pages;
}

export function captions(box,tokens,starts,render) {
  const pages=captionPages(tokens);
  let current, index=0;
  return time=>{
    while(index>0 && time<starts[tokens[index].from]) index--;
    while(index+1<tokens.length && time>=starts[tokens[index+1].from]) index++;
    if(!current || index<current.start || index>=current.end) {
      current=pages.find(p=>p.end>index);
      box.innerHTML=tokens.slice(current.start,current.end).map(t=>
        '<span class="lp-word">'+render(t.show)+'</span>').join(' ');
    }
    for(let i=0;i<box.children.length;i++) {
      const k=i+current.start;
      box.children[i].classList.toggle('is-said',k<=index);
      box.children[i].classList.toggle('is-speaking',k===index);
    }
  };
}
