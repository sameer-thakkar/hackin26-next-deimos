import { CSSProp as _CSSProp } from 'styled-components';

declare module 'react' {
	interface Attributes {
		css?: _CSSProp;
	}
}
