import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';

const DummyImage = styled.div`
	position: relative;
	width: 100%;
	min-height: 18.3em;
	overflow: hidden;
	border-radius: 0.4em;
`;

const DummyContentWrapper = styled.div`
	width: 100%;
	display: grid;
	grid-gap: 0.8em;

	* {
		border-radius: 0.3em;
	}
`;

const DummyL1Booster = styled.div`
	width: 80%;
	height: 0.7em;
`;

const DummyTitle = styled.div`
	width: 100%;
	height: 1em;
`;

const DummyL2Booster = styled.div`
	width: 40%;
	height: 1em;
`;

const DummyPrice = styled.div`
	width: 25%;
	height: 1.1em;
	margin-top: 0.4em;
`;

const DummyCard = styled.div`
	min-width: 28.3em;
	min-height: 23em;
	margin-right: 1em;
	display: grid;
	grid-gap: 1.2em;

	${DummyImage},
	${DummyL1Booster},
	${DummyTitle},
	${DummyL2Booster},
	${DummyPrice} {
		animation: skeleton-shine 1.8s linear infinite forwards;
		background: #f9f7f7;
		background: linear-gradient(
			to right,
			#e6e5e5 8%,
			#f9f7f7 38%,
			#e6e5e5 54%
		);
		background-size: 1000px 640px;
	}

	@keyframes skeleton-shine {
		0% {
			background-position: -468px 0;
		}
		100% {
			background-position: 468px 0;
		}
	}
`;

const DummyProductCard = () => (
	<DummyCard>
		<DummyImage />
		<DummyContentWrapper>
			<DummyL1Booster />
			<DummyTitle />
			<DummyL2Booster />
			<DummyPrice />
		</DummyContentWrapper>
	</DummyCard>
);

DummyProductCard.propTypes = {
	position: PropTypes.number.isRequired,
};

export default DummyProductCard;
