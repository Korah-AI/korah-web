// Import tests directly so the runner also works in environments that disallow
// subprocess creation. node:test emits the report after all imports complete.
import './collegeboard-content.test.js';
import './assessment-content.test.js';
import './sat-remix.test.js';
import './sat-remix-cache.test.js';
import './seo-desmos.test.js';
import './sat-datasets.test.js';
import './november-collection.test.js';
