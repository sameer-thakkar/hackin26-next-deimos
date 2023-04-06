import React from 'react';

import { LangContext } from '../contexts/langContext';

// This function takes a component...
export function withLang(Component: any) {
	// ...and returns another component...
	return function LangComponent(props: any) {
		// ... and renders the wrapped component with the context theme!
		// Notice that we pass through any additional props as well
		return (
			<LangContext.Consumer>
				{lang => <Component {...props} lang={lang} />}
			</LangContext.Consumer>
		);
	};
}
