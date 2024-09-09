/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

export const CoreStickyWrapper = styled.div`
	width: 100%;
	flex: none;
	z-index: 5;

	.core-sticky-parent {
		position: relative;
		z-index: 10;
	}

	.core-sticky-wrapper {
		width: 100%;
		flex: none;
		z-index: 5;
	}

	.core-sticky-fixed-top {
		position: fixed;
		z-index: 10;
	}

	.core-sticky-fixed-bottom {
		position: fixed;
	}

	.core-sticky-absolute-top {
		position: absolute;
	}

	.core-sticky-trans {
		transition: 200ms linear;
	}
`;
