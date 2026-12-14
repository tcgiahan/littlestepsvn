import {readFileSync,writeFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const source=readFileSync(new URL('./public/products.js',import.meta.url),'utf8');
const catalog=runInNewContext(source+'\nproducts',{},{timeout:1000});
const items=catalog.map(({id,name,price,gift})=>({id,name,price,gift:!!gift}));
writeFileSync(new URL('./lib/catalog.mjs',import.meta.url),'const items='+JSON.stringify(items,null,2)+';\nexport const products=new Map(items.map(product=>[product.id,product]));\n');
