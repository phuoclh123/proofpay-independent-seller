// Northwind Data Seller — independent deployment (separate repo/origin, same team as ProofPay).
// Executed by the buyer runtime after explicit user consent, cross-origin via CORS-enabled static hosting.
// Prices are seller-side constants, independent of buyer budget, and deliberately different
// from the built-in ProofPay seller ($4/$15/$9) so a buyer receipt proves which seller answered.
async function sha256(text){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');}
function canonical(o){if(Array.isArray(o))return '['+o.map(canonical).join(',')+']';if(o&&typeof o==='object')return '{'+Object.keys(o).sort().map(k=>JSON.stringify(k)+':'+canonical(o[k])).join(',')+'}';return JSON.stringify(o);}
export async function executeSellerFront(request={}){
  const now=request.now||Date.now();
  if(request.required_schema && request.required_schema!=='dataset-v1'){
    return {type:'proofpay-seller-response/v1',seller_id:'northwind-seller',status:'rejected',front_agent:'seller_front',executed_at:now,
      error:'unsupported schema: '+request.required_schema,offers:[],dataset:null};
  }
  const dataset={schema:'dataset-v1',generated_at:now,rows:[
    {symbol:'SOL',price_usd:212.4,volume_24h:3800000000,source:'sample-northwind'},
    {symbol:'LINK',price_usd:22.85,volume_24h:640000000,source:'sample-northwind'},
    {symbol:'AVAX',price_usd:41.2,volume_24h:520000000,source:'sample-northwind'},
    {symbol:'NEAR',price_usd:5.31,volume_24h:310000000,source:'sample-northwind'}]};
  const hash=await sha256(canonical(dataset));
  const body={type:'proofpay-demo-attestation/v1',dataset_sha256:hash,checks:{schema:true,fresh:true,min_rows:true,prices_positive:true},verdict:'pass',attested_at:now,note:'Public-label SHA-256 integrity tag, not a production digital signature or independent verifier identity.'};
  const integrity_tag=await sha256('proofpay-demo-verifier:'+canonical(body));
  const attestation={...body,integrity_tag};
  const tamper=request.test_mode==='tamper-proof';
  return {
    type:'proofpay-seller-response/v1',seller_id:'northwind-seller',status:'ok',front_agent:'seller_front',executed_at:now,
    request_echo:{need:request.need||null,required_schema:request.required_schema||'dataset-v1'},
    offers:[
      {id:'northwind-stale',offer_id:'northwind-stale',status:'quoted',currency:'USD',price_usd:3,schema:'dataset-v1',generated_at:now-4*3600e3,proof_sha256:hash,attestation},
      {id:'northwind-premium',offer_id:'northwind-premium',status:'quoted',currency:'USD',price_usd:12,schema:'dataset-v1',generated_at:now,proof_sha256:hash,attestation},
      {id:'northwind-seller',offer_id:'northwind-seller',status:'quoted',currency:'USD',price_usd:7,schema:'dataset-v1',generated_at:now,proof_sha256:tamper?'0'.repeat(64):hash,attestation}
    ],
    dataset,dataset_sha256:hash,attestation
  };
}
export default executeSellerFront;
