import { appIdentifier, integrationId } from './parameters.js';

const sendMain = payload =>
{
  window.parent.postMessage({
    appIdentifier,
    integrationId,
    ...payload,
  }, '*');
};

const receiveMain = actions =>
{
  const controller = new AbortController();

  window.addEventListener('message', ({ data, source }) =>
  {
    // Only the embedding VARIO Cloud talks to the app, never a sibling frame or another window
    if (source !== window.parent)
    {
      return;
    }

    Object.keys(actions).forEach(key =>
    {
      if (typeof data === 'object' && key in data)
      {
        actions[key](data[key]);
      }
    });
  }, { signal: controller.signal });

  return () => controller.abort();
};

export { sendMain, receiveMain };
