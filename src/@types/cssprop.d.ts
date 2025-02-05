/* eslint-disable-next-line no-restricted-imports */
import type { CSSProp } from 'styled-components';

declare module 'react' {
	interface Attributes {
		css?: CSSProp;
	}
}
