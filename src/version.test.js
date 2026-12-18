import { APP_VERSION } from './version';

const pkg = require('../package.json');

test('APP_VERSION matches "version" in package.json', () => {
    expect(APP_VERSION).toBe(pkg.version);
});
