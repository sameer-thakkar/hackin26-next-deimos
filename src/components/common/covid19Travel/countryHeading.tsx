import React from 'react';
import styled from 'styled-components';

const Heading = styled.h1`
	margin: 0 auto;
	width: 1200px;
	color: white;
	font-family: Graphik;
	@media (max-width: 1200px) {
		width: 100%;
		padding: 0 16px;
	}
	@media (max-width: 768px) {
		text-align: left;
		top: 42%;
		font-size: 24px;
		line-height: 26px;
	}
`;

const Line1 = styled.div`
	font-weight: 500;
	font-size: 24px;
	line-height: 26px;
	@media (max-width: 768px) {
		font-size: 14px;
		line-height: 15px;
		margin-bottom: 8px;
	}
`;

const Line2 = styled.div`
	font-weight: 600;
	font-size: 100px;
	line-height: 110px;
	margin-left: -6px;
	@media (max-width: 768px) {
		font-size: 40px;
		line-height: 32px;
		margin-bottom: 12px;
		margin-left: -4px;
	}
`;

const Line3 = styled.div`
	font-weight: 500;
	font-size: 12px;
	line-height: 28px;
	padding: 2px 12px;
	background: #34a853;
	border-radius: 4px;
	width: max-content;
	@media (max-width: 768px) {
		font-size: 10px;
		line-height: 11px;
		padding: 7px 5px;
	}
`;

const CountryHeading: React.FC<{ countryName: string }> = ({ countryName }) => {
	return (
		<Heading>
			<Line1>Post COVID 19 Travel Guide to</Line1>
			<Line2>{countryName.toUpperCase()}</Line2>
			<Line3>LIVE UPDATES</Line3>
		</Heading>
	);
};

export default CountryHeading;
