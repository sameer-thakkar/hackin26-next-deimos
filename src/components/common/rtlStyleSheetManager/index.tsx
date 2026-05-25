import type { ComponentProps, PropsWithChildren } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import { StyleSheetManager } from 'styled-components';
import rtlPlugin from 'stylis-plugin-rtl';

const RtlStyleSheetManager = ({ children }: PropsWithChildren) => (
	<StyleSheetManager
		stylisPlugins={
			[rtlPlugin] as unknown as ComponentProps<
				typeof StyleSheetManager
			>['stylisPlugins']
		}
	>
		{children}
	</StyleSheetManager>
);

export default RtlStyleSheetManager;
