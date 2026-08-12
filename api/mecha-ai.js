
export default async function handler(req,res){
  if(req.method!=='POST') return res.status(405).json({error:'Method not allowed'});
  // Safe placeholder for the demo. No API secret is exposed to the browser.
  // Later, connect your chosen AI provider here using a server-side environment variable.
  return res.status(501).json({
    error:'AI provider is not connected yet.',
    fallback:true
  });
}
