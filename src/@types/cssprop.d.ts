/* eslint-disable-next-line no-restricted-imports */
import { CSSProp } from 'styled-components';

declare module 'react' {
	interface Attributes {
		css?: CSSProp;
	}
}
