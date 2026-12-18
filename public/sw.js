self.addEventListener('fetch',event=>{if(event.request.mode==='navigate')event.respondWith(fetch(event.request).catch(()=>new Response('Conéctate a internet y vuelve a abrir LuzmiLAB.')))})
