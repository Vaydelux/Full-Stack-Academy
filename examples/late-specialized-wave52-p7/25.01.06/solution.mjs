export function sql(){return "with dedup as (select distinct event_id,tenant,units from {{ ref('events') }}) select tenant,sum(units) total from dedup group by tenant"}
