/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../src/App';

jest.mock('@reclaimprotocol/inapp-rn-sdk', () => ({
  ReclaimVerification: Object.assign(
    jest.fn().mockImplementation(() => ({
      startVerificationFromUrl: jest.fn(),
      ping: jest.fn(),
    })),
    { ReclaimVerificationException: class extends Error {}, ExceptionType: {} },
  ),
}));

test('renders correctly', async () => {
  await ReactTestRenderer.act(() => {
    ReactTestRenderer.create(<App />);
  });
});
