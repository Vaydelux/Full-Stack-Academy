import { redirect } from 'next/navigation';

// Keep old shared lesson links working, while the default entry is the course.
export default async function Home({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
 const params=await searchParams;
 if(typeof params.lesson==='string'&&/^\d{2}\.\d{2}\.\d{2}$/.test(params.lesson)){
  const query=new URLSearchParams({lesson:params.lesson});
  if(params.mode==='practice')query.set('mode','practice');
  redirect('/workspace?'+query.toString());
 }
 redirect('/learn');
}
