export function sql(){return "select tenant,sum(units) total from {{ ref('events') }} group by tenant"}
