import type { Metadata } from 'next';
import Link from 'next/link';
import { DocShell, DocNotice } from '@/components/course/DocShell';
import { SupplementaryReviewExplorer } from '@/components/course/SupplementaryReviewExplorer';
import { supplementaryReviews } from '@/lib/academy/supplementary-review';
export const metadata: Metadata={title:'Supplementary practice | Full-Stack Engineering Academy',description:'Review-only supplemental acceptance exercises.',robots:{index:false,follow:true}};
export default function SupplementaryPracticePage(){
 return <DocShell><nav aria-label="Breadcrumb" className="mb-5 text-xs text-slate-500"><Link href="/learn">Curriculum</Link> / <Link href="/learn/reading">Reading editions</Link> / Supplementary practice</nav>
 <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Supplementary practice</h1>
 <p className="mt-3 text-sm">{supplementaryReviews.length} topic-specific exercises with successful automated acceptance at pinned source revisions.</p>
 <div className="mt-5"><DocNotice>Review only. These exercises do not establish full semantic alignment, independent editorial approval, production qualification or course credit. The website does not execute code.</DocNotice></div>
 <SupplementaryReviewExplorer entries={supplementaryReviews.map(({id,title,scope,environment})=>({id,title,scope,environment}))}/></DocShell>;
}
