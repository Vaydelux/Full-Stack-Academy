export function markup(){return '<button id="next">Next</button><ul>'+Array.from({length:1000},(_,i)=>'<li>Row '+(i+1)+'</li>').join('')+'</ul>'}
