import { sendMain, receiveMain } from './communication.js';
import { uimode, detailDatagridTable, isDark } from './parameters.js';

const sharedSettings = { uimode, detailDatagridTable };

const transferSettings = (key, value) =>
{
  sendMain({
    updateSettings: {
      key,
      value,
    },
  });
};

const initSharedSettings = () =>
{
  initUIMode();

  receiveMain({
    updateSettings: data =>
    {
      sharedSettings[data.key] = data.value;

      initUIMode();
    },
  });
};

const initUIMode = () =>
{
  const { classList } = window.document.body;

  classList.toggle('v-dark', isDark(sharedSettings.uimode));
  classList.toggle('v-uimode-barrierfree', sharedSettings.uimode === 'barrierfree');
};

export { initSharedSettings, transferSettings, sharedSettings };
