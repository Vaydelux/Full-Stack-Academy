export function markup(points,tenant){return '<section aria-label="Map">'+points.map(x=>'<span data-marker="'+x.id+'">'+x.label+'</span>').join('')+'</section><ul></ul>'}
