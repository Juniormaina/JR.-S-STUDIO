import * as h from '../../server/handlers.js';
import { route } from '../../server/vercel.js';

export default route('GET', (req) => h.template(req.query.id));
