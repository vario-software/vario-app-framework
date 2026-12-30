const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const { UnsecuredJWT } = require('jose');
const { runInContext } = require('#backend/utils/context.js');
const OfflineToken = require('#backend/modules/offlineToken.js');

const TENANT = 'tn0000001234';
const CLIENT_ID = 'app-client';

function storeOf()
{
  const app = { client: { clientId: CLIENT_ID }, accessToken: { delete: () => null } };
  const store = new OfflineToken(app);

  store.database = {
    data: {},
    update: async change => change(store.database.data),
  };

  return {
    store,
    set: offlineToken => runInContext({ app }, () => store.set(TENANT, offlineToken)),
  };
}

function offlineTokenOf(iss)
{
  return new UnsecuredJWT({ iss, azp: CLIENT_ID }).encode();
}

describe('OfflineToken', () =>
{
  test('stores the token of the tenant realm', async () =>
  {
    const { store, set } = storeOf();
    const offlineToken = offlineTokenOf(`https://sso.vario.cloud/realms/${TENANT}`);

    await set(offlineToken);

    assert.equal(await store.get(TENANT), offlineToken);
  });

  test('does not store a token of an issuer outside the platform', async () =>
  {
    const { store, set } = storeOf();

    await assert.rejects(
      set(offlineTokenOf(`https://sso.attacker.example/realms/${TENANT}`)),
      { message: 'INVALID_OFFLINE_TOKEN', statusCode: 400 },
    );

    assert.equal(await store.get(TENANT), undefined);
  });

  test('does not store a token of another tenant realm', async () =>
  {
    const { store, set } = storeOf();

    await assert.rejects(
      set(offlineTokenOf('https://sso.vario.cloud/realms/tn0000009999')),
      { message: 'INVALID_OFFLINE_TOKEN', statusCode: 400 },
    );

    assert.equal(await store.get(TENANT), undefined);
  });
});
