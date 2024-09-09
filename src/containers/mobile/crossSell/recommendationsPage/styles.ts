/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { PopupWrapper } from 'Components/common/crossSell/productCard/styles';
import { StyledContainer } from 'Components/mobile/crossSell/orderDetails';

export const PageWrapper = styled.main`
	${StyledContainer}, ${PopupWrapper} {
		.core-popup-slide-body {
			top: calc(100% - 85vh);
			top: calc(100% - (var(--1dvh, 1vh) * 85));
			top: calc(100% - 85dvh);
		}
	}
`;
