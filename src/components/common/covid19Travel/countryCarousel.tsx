import React from 'react';
import nukaCarousel from 'nuka-carousel';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { CHEVRON_BUTTON } from 'Assets/commonSvgs';

import OverflowScroll from './overflowScroll';

const CountryCard = styled.a`
	height: 72px;
	border: 1px solid #c4c4c4;
	box-sizing: border-box;
	border-radius: 4px;
	display: grid;
	grid-template-columns: max-content auto;
	padding: 12px;
	grid-gap: 20px;
	img {
		width: 48px;
		height: 48px;
	}
	span {
		align-self: center;
	}
`;

const CountryCarousel = ({ countries, isMobile }: any) => {
	const NukaCarousel: any = nukaCarousel;
	const countryCards = countries.map((country: any, index: any) => {
		let displayCountryName = country.name;
		if (country.name === 'United Arab Emirates') displayCountryName = 'UAE';
		else if (country.name === 'United States of America')
			displayCountryName = 'USA';
		return (
			<CountryCard
				key={index}
				href={`/covid-travel-restrictions/${country.name
					.split(' ')
					.join('-')
					.toLowerCase()}`}
				target='_blank'
			>
				<img src={country.flagImage?.url} alt={country.name} />
				<span>{displayCountryName}</span>
			</CountryCard>
		);
	});

	return (
		<div
			css={`
				margin: 48px 0;
				* {
					outline: none;
				}
			`}
		>
			{isMobile ? (
				<OverflowScroll minWidthChild='180px'>
					{countryCards}
				</OverflowScroll>
			) : (
				<NukaCarousel
					renderCenterRightControls={({
						// @ts-expect-error TS(7031): Binding element 'nextSlide' implicitly has an 'any... Remove this comment to see the full error message
						nextSlide,
						// @ts-expect-error TS(7031): Binding element 'currentSlide' implicitly has an '... Remove this comment to see the full error message
						currentSlide,
					}) => {
						if (countries.length - currentSlide === 6) return null;
						return (
							<div
								onClick={nextSlide}
								css={`
									position: absolute;
									top: -25px;
									right: -25px;
									cursor: pointer;
								`}
							>
								{CHEVRON_BUTTON}
							</div>
						);
					}}
					renderCenterLeftControls={({
						// @ts-expect-error TS(7031): Binding element 'previousSlide' implicitly has an ... Remove this comment to see the full error message
						previousSlide,
						// @ts-expect-error TS(7031): Binding element 'currentSlide' implicitly has an '... Remove this comment to see the full error message
						currentSlide,
					}) => {
						if (currentSlide === 0) return null;
						return (
							<div
								onClick={previousSlide}
								css={`
									transform: rotate(-180deg) translateY(50%);
									position: absolute;
									top: -5px;
									left: -25px;
									cursor: pointer;
								`}
							>
								{CHEVRON_BUTTON}
							</div>
						);
					}}
					renderBottomCenterControls={() => null}
					slidesToShow={6}
					cellSpacing={24}
				>
					{countryCards}
				</NukaCarousel>
			)}
		</div>
	);
};

export default CountryCarousel;
