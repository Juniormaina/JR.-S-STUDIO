import * as h from '../server/handlers.js';
import { route } from '../server/vercel.js';

export default route('POST', (req) => h.compile(req.body));
