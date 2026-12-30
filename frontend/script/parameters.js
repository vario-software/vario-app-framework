const url = new URL(window.location.href);

const parameters = url.searchParams;

const appIdentifier = parameters.get('appIdentifier');
const integrationId = parameters.get('integrationId');

const language = parameters.get('language');
const supportMode = parameters.get('supportMode');
const myCompanyId = parameters.get('myCompanyId');
const uimode = parameters.get('uimode');
const detailDatagridTable = parameters.get('detailDatagridTable');

const superUser = parameters.get('superUser');
const permissions = parameters.get('permissions');

const additionalPayload = parameters.get('additionalPayload');

// The accessible mode is dark in the ERP as well
const isDark = mode => mode === 'dark' || mode === 'barrierfree';

export {
  appIdentifier,
  integrationId,

  language,
  supportMode,
  myCompanyId,
  uimode,
  detailDatagridTable,

  superUser,
  permissions,

  additionalPayload,

  isDark,
};
