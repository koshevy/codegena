import { createElement, type ReactElement } from 'react';
import { HelmetProvider } from 'react-helmet-async';

import App, { type DocumentationAppProps } from './app';

export * from './app';

export default function DocumentationRemote(props: DocumentationAppProps): ReactElement {
  return createElement(HelmetProvider, null, createElement(App, props));
}
