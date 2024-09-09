import React from 'react';
import classNames from 'classnames';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import colors from 'Static/typography/colors';

const ShimmerContainer = styled.div`
	display: flex;
	flex-direction: column;
	height: 4.625rem;
	width: 3.875rem;
	align-items: center;
	justify-content: center;
	.shim {
		background: linear-gradient(
			249.08deg,
			${colors.GREY['E2']} 25.57%,
			rgba(249, 247, 247, 0.59) 97.08%
		);
	}
`;

const SmallBlock = styled.div`
	height: 0.375rem;
	width: 1.75rem;
	background: ${colors.GREY['E2']};
	transition: background 500ms linear !important;
`;

const BigBlock = styled.div`
	height: 0.5625rem;
	width: 2.5rem;
	background: ${colors.GREY['E2']};
	margin: 0.5rem 0;
	transition: background 500ms linear !important;
`;

const ShimmerBlock = () => {
	const [showShimmer, setShowShimmer] = React.useState(false);
	React.useEffect(() => {
		const interval = setInterval(() => {
			setShowShimmer(showShimmer => !showShimmer);
		}, 1000);
		return () => clearInterval(interval);
	}, []);
	const shimmerContainerClass = classNames({
		shim: showShimmer,
	});
	return (
		<ShimmerContainer>
			<SmallBlock className={shimmerContainerClass} />
			<BigBlock className={shimmerContainerClass} />
			<SmallBlock className={shimmerContainerClass} />
		</ShimmerContainer>
	);
};

ShimmerBlock.propTypes = {};

export default ShimmerBlock;
