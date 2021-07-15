/* Node Dependencies */
import React from 'react';
import styled from 'styled-components';
import classNames from 'classnames';

/* Typography */
import colors from 'Static/typography/colors';

/* Styled Components */
const ShimmerContainer = styled.div`
	display: flex;
	flex-direction: column;
	height: 7.4em;
	width: 6.2em;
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
	height: 0.6em;
	width: 2.8em;
	background: ${colors.GREY['E2']};
	transition: background 500ms linear !important;
`;

const BigBlock = styled.div`
	height: 0.9em;
	width: 4em;
	background: ${colors.GREY['E2']};
	margin: 0.8em 0;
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
