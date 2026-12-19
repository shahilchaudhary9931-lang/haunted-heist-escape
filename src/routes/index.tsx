import { createFileRoute } from '@tanstack/react-router';
import { lazy, Suspense } from 'react';
const Game = lazy(() => import('../game/Game'));
export const Route = createFileRoute('/')({
 ssr: false,
 head: () => ({meta:[{title:'Haunted Escape: The Midnight Heist'},{name:'description',content:'Steal the relic. Escape Blackthorn Estate. A cinematic 3D endless runner with a ghost on your heels.'},{property:'og:title',content:'Haunted Escape: The Midnight Heist'},{property:'og:description',content:'Three lanes. One way out. Play the original 3D horror endless runner.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component: Index,
});
function Index(){return <Suspense fallback={<div className="loading-screen">AWAKENING THE ESTATE…</div>}><Game/></Suspense>;}
