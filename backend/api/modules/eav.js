const { getApp } = require('#backend/utils/context.js');

const Eav = class
{
  constructor(ApiAdapter)
  {
    this.ApiAdapter = ApiAdapter;
  }

  getGroup = async function(groupKey)
  {
    const app = getApp();

    const { data: eavGroup } = await this.ApiAdapter.fetch(`/community/${app.version}/cmn/eav-groups/by-key/${groupKey}`, {
      method: 'GET',
    });

    return eavGroup;
  };

  setGroup = async function(eavGroup)
  {
    const existingGroup = await this.getGroupIdByKey(eavGroup.key);

    if (existingGroup)
    {
      return { ...eavGroup, id: existingGroup };
    }

    const app = getApp();

    try
    {
      const { data } = await this.ApiAdapter.fetch(`/community/${app.version}/cmn/eav-groups`, {
        method: 'POST',
        body: JSON.stringify(eavGroup),
      });

      return data;
    }
    catch (error)
    {
      const createdMeanwhile = error.statusCode === 422
        && await this.getGroupIdByKey(eavGroup.key).catch(() => null);

      if (!createdMeanwhile)
      {
        throw error;
      }

      return { ...eavGroup, id: createdMeanwhile };
    }
  };

  changeGroup = async function (groupKey, callback)
  {
    let eavGroup = await this.getGroup(groupKey);

    const app = getApp();

    eavGroup = callback(eavGroup);

    eavGroup = await this.ApiAdapter.fetch(`/community/${app.version}/cmn/eav-groups/${eavGroup.id}`, {
      method: 'PUT',
      body: JSON.stringify(eavGroup),
    });

    return eavGroup.data;
  };

  deleteGroup = async function (groupKey)
  {
    const eavGroup = await this.getGroup(groupKey);
    const app = getApp();

    await this.ApiAdapter.fetch(`/community/${app.version}/cmn/eav-groups/${eavGroup.id}/remove-data`, {
      method: 'POST',
      body: JSON.stringify({ entities: eavGroup.entities }),
    });

    await this.ApiAdapter.fetch(`/community/${app.version}/cmn/eav-groups/${eavGroup.id}`, {
      method: 'DELETE',
    });

    return true;
  };

  // eslint-disable-next-line default-param-last
  removeDataFromGroup = async function (groupKey, attributeKeys = [], entities)
  {
    const eavGroup = await this.getGroup(groupKey);
    const app = getApp();

    const attributeId = attributeKeys
      .map(attrKey => eavGroup.attributes?.find(({ key }) => key === attrKey)?.id)
      .filter(id => id !== null && id !== undefined);

    // Without attributeId the ERP purges the whole group, so keys that no longer exist must not widen the purge.
    if (attributeKeys.length > 0 && attributeId.length === 0)
    {
      return false;
    }

    // Unfiltered on purpose: the ERP rejects entities the group is not attached to.
    const body = { entities: Array.isArray(entities) ? entities : eavGroup.entities };

    // Omit attributeId to remove all of the group's attribute data for the target entities (mirrors
    // deleteGroup); include it to limit the purge to specific attributes.
    if (attributeId.length > 0)
    {
      body.attributeId = attributeId;
    }

    await this.ApiAdapter.fetch(`/community/${app.version}/cmn/eav-groups/${eavGroup.id}/remove-data`, {
      method: 'POST',
      body: JSON.stringify(body),
    });

    return true;
  };

  getGroupIdByKey = async function(groupKey)
  {
    try
    {
      const eavGroup = await this.getGroup(groupKey);

      return eavGroup.id;
    }
    catch (error)
    {
      if (error.statusCode === 404)
      {
        return null;
      }

      throw error;
    }
  };
};

module.exports = Eav;
