// Use a separate optimized build so preview data never gets bundled into the live store.
const {spawnSync}=require('node:child_process');
const cli=require.resolve('next/dist/bin/next');
process.env.NEXT_PUBLIC_CRAFT_PREVIEW='1';
const result=spawnSync(process.execPath,[cli,'build'],{stdio:'inherit',env:process.env});
if(result.status!==0)process.exit(result.status||1);
process.argv.splice(1,1,cli,'start','--hostname','127.0.0.1');
require(cli);
