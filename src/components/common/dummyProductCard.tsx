import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';

const DummyImage = styled.div`
	position: relative;
	width: 100%;
	min-height: 17.6rem;
	overflow: hidden;
	border-radius: 0.4rem;
	align-self: flex-start;
`;

const DummyContentWrapper = styled.div`
	width: 100%;
	display: grid;
	grid-gap: 0.8rem;

	* {
		border-radius: 0.3rem;
	}
`;

const DummyL1Booster = styled.div`
	width: 80%;
	height: 0.7rem;
`;

const DummyTitle = styled.div`
	width: 100%;
	height: 1rem;
`;

const DummyL2Booster = styled.div`
	width: 40%;
	height: 1rem;
`;

const DummyPrice = styled.div`
	width: 25%;
	height: 1.1rem;
	margin-top: 0.4rem;
`;

const DummyCard = styled.div`
	min-width: 28.2rem;
	min-height: 23rem;
	margin-right: 1rem;
	display: grid;
	grid-gap: 1.2rem;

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

const DummyProductCard = ({ className = '' }: { className?: string }) => (
	<DummyCard className={className}>
		<DummyImage />
		<DummyContentWrapper>
			<DummyL1Booster />
			<DummyTitle />
			<DummyL2Booster />
			<DummyPrice />
		</DummyContentWrapper>
	</DummyCard>
);

export default DummyProductCard;
