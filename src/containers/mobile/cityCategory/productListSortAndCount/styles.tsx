/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { StyledProductListSortAndCountContainer } from 'Containers/desktop/cityCategory/productListSortAndCount/styles';

export const StyledMobileProductListSortAndCountContainer = styled(
	StyledProductListSortAndCountContainer,
)`
	padding: 1rem 1.5rem 0 1.5rem;
	margin-bottom: 0.75rem;

	.sort-orders {
		padding: 0 1.5rem;
		margin-top: 0.75rem;
	}
`;
