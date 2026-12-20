import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import fs from 'node:fs';
import YAML from 'yaml';
import api from './routes/api.js';
import { errorHandler, notFound } from './middlewares/errors.js';
const app=express();
app.use(cors());
// Important : le webhook doit recevoir les octets bruts avant le parseur JSON.
app.use('/api/v1/webhooks/payment',express.raw({type:'application/json'}));
app.use(express.json());
app.get('/',(req,res)=>res.json({success:true,message:'API École de Formation opérationnelle'}));
app.use('/api/v1',api);
const specPath=new URL('../../docs/openapi.yaml',import.meta.url);
if(fs.existsSync(specPath)) { const spec=YAML.parse(fs.readFileSync(specPath,'utf8')); app.use('/api/docs',swaggerUi.serve,swaggerUi.setup(spec)); }
app.use(notFound); app.use(errorHandler);
export default app;
