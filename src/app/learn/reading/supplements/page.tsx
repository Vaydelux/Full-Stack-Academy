import type { Metadata } from 'next';
import Link from 'next/link';
import { DocShell, DocNotice } from '@/components/course/DocShell';
import { SupplementaryReviewExplorer } from '@/components/course/SupplementaryReviewExplorer';
import { supplementaryReviews } from '@/lib/academy/supplementary-review';
export const metadata: Metadata={title:'Supplementary practice | Full-Stack Engineering Academy',description:'Topic-specific practice exercises and reference solutions.',robots:{index:false,follow:true}};
export default function SupplementaryPracticePage(){
 return <DocShell><nav aria-label="Breadcrumb" className="mb-5 text-xs text-slate-500"><Link href="/learn">Curriculum</Link> / <Link href="/learn/reading">Reading editions</Link> / Supplementary practice</nav>
 <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Supplementary practice</h1>
 <p className="mt-3 text-sm">{supplementaryReviews.length} topic-specific exercises: {supplementaryReviews.filter(x=>x.environment==='local-node').length} local Node exercises and {supplementaryReviews.filter(x=>x.environment==='isolated-hosted').length} isolated hosted exercises. Reference implementations were tested at pinned source revisions.</p>
 <div className="mt-5"><DocNotice>Practice with the starter source, run the documented tests in the appropriate environment, then compare the reference solution. External services are optional advanced practice. The website does not execute code or issue certification.</DocNotice></div>
 <SupplementaryReviewExplorer entries={supplementaryReviews.map(({id,title,scope,environment})=>({id,title,scope,environment}))}/></DocShell>;
}
