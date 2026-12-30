import { receiveMain } from './communication.js';

let appToken;

const initAppTokenHandling = () =>
{
  const url = new URL(window.location.href);

  appToken = url.searchParams.get('appToken');

  receiveMain({
    appToken: token =>
    {
      if (token)
      {
        appToken = token;
      }
    },
  });
};

const getAppToken = () => appToken;

export { initAppTokenHandling, getAppToken };
