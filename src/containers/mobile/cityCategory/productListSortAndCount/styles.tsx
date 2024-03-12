import styled from 'styled-components';

import { StyledProductListSortAndCountContainer } from 'Containers/desktop/cityCategory/productListSortAndCount/styles';

export const StyledMobileProductListSortAndCountContainer = styled(
	StyledProductListSortAndCountContainer,
)`
	padding: 1.6rem 2.4rem 0 2.4rem;
	margin-bottom: 1.2rem;

	.sort-orders {
		padding: 0 2.4rem;
		margin-top: 1.2rem;
	}
`;
