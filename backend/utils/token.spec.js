const { test, describe, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const { UnsecuredJWT } = require('jose');
const { runInContext } = require('#backend/utils/context.js');
const { validateOfflineToken } = require('#backend/utils/token.js');

const TENANT = 'tn0000001234';
const CLIENT_ID = 'app-client';

function offlineTokenOf(iss, azp = CLIENT_ID)
{
  return new UnsecuredJWT({ iss, azp }).encode();
}

function validate(offlineToken, tenant = TENANT)
{
  const app = { client: { clientId: CLIENT_ID } };

  return runInContext({ app }, () => validateOfflineToken(offlineToken, tenant));
}

// A pending promise would let the test runner wait forever, so it counts as a failure.
function rejects(promise)
{
  return assert.rejects(Promise.race([
    promise,
    new Promise(resolve =>
    {
      setTimeout(resolve, 500, 'pending').unref();
    }),
  ]));
}

describe('validateOfflineToken', () =>
{
  afterEach(() =>
  {
    delete process.env.SSO_HOSTS;
  });

  test('accepts the token of the tenant realm on the platform sign-in', async () =>
  {
    const iss = `https://sso.vario.cloud/realms/${TENANT}`;

    const payload = await validate(offlineTokenOf(iss));

    assert.equal(payload.iss, iss);
  });

  test('accepts the sign-in of the other platform clusters', async () =>
  {
    for (const host of ['sso.stage-vario.cloud', 'sso.dev-vario.cloud', 'sso.ops-vario.cloud'])
    {
      // eslint-disable-next-line no-await-in-loop
      await validate(offlineTokenOf(`https://${host}/realms/${TENANT}`));
    }
  });

  test('rejects an issuer outside the platform', async () =>
  {
    await rejects(validate(offlineTokenOf(`https://sso.attacker.example/realms/${TENANT}`)));
    await rejects(validate(offlineTokenOf(`https://sso.vario.cloud.attacker.example/realms/${TENANT}`)));
    await rejects(validate(offlineTokenOf(`https://sso.vario.cloud@attacker.example/realms/${TENANT}`)));
    await rejects(validate(offlineTokenOf(`https://sso.evil-vario.cloud/realms/${TENANT}`)));
  });

  test('rejects an issuer that is not exactly the realm address', async () =>
  {
    await rejects(validate(offlineTokenOf(`http://sso.vario.cloud/realms/${TENANT}`)));
    await rejects(validate(offlineTokenOf(`https://sso.vario.cloud:8443/realms/${TENANT}`)));
    await rejects(validate(offlineTokenOf(`https://sso.vario.cloud/realms/${TENANT}/../other`)));
    await rejects(validate(offlineTokenOf(`https://sso.vario.cloud/realms/${TENANT}?x=1`)));
    await rejects(validate(offlineTokenOf(undefined)));
  });

  test('rejects the token of another tenant realm', async () =>
  {
    await rejects(validate(offlineTokenOf('https://sso.vario.cloud/realms/tn0000009999')));
  });

  test('checks the sign-in host even without a tenant', async () =>
  {
    await validate(offlineTokenOf(`https://sso.vario.cloud/realms/${TENANT}`), null);

    await rejects(validate(offlineTokenOf(`https://sso.attacker.example/realms/${TENANT}`), null));
    await rejects(validate(offlineTokenOf('https://sso.vario.cloud/realms/a/b'), null));
  });

  test('takes the allowed sign-in hosts from SSO_HOSTS', async () =>
  {
    process.env.SSO_HOSTS = 'sso.example.test, sso.other.test';

    await validate(offlineTokenOf(`https://sso.other.test/realms/${TENANT}`));

    await rejects(validate(offlineTokenOf(`https://sso.vario.cloud/realms/${TENANT}`)));
  });

  test('rejects a token issued for another client', async () =>
  {
    await rejects(validate(offlineTokenOf(`https://sso.vario.cloud/realms/${TENANT}`, 'other-client')));
  });

  test('rejects an unreadable token instead of never answering', async () =>
  {
    await rejects(validate('not-a-token'));
  });
});
