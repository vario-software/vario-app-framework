const { validateOfflineToken } = require('#backend/utils/token.js');
const HttpError = require('#backend/utils/httpError.js');

class OfflineToken
{
  constructor(app, filename = 'offlineToken.db')
  {
    this.app = app;
    this.filename = filename;
    this.database = {};
  }

  async init()
  {
  // eslint-disable-next-line v-custom-rules/no-await-on-import
    const { JSONFilePreset } = await import('lowdb/node');

    this.database = await JSONFilePreset(this.filename, {});
  }

  #assertTenant(tenant)
  {
    if (!tenant)
    {
      throw new HttpError(
        'MISSING_TENANT',
        400,
        'backend/modules/offlineToken',
      );
    }
  }

  async get(tenant)
  {
    this.#assertTenant(tenant);

    return this.database.data[tenant];
  }

  async set(tenant, offlineToken)
  {
    this.#assertTenant(tenant);

    try
    {
      await validateOfflineToken(offlineToken, tenant);
    }
    catch
    {
      throw new HttpError(
        'INVALID_OFFLINE_TOKEN',
        400,
        'backend/modules/offlineToken',
      );
    }

    this.app.accessToken.delete(tenant);

    return this.database.update(tokens =>
    {
      tokens[tenant] = offlineToken;
    });
  }

  async delete(tenant)
  {
    this.#assertTenant(tenant);

    this.app.accessToken.delete(tenant);

    return this.database.update(tokens =>
    {
      delete tokens[tenant];
    });
  }
}

module.exports = OfflineToken;
