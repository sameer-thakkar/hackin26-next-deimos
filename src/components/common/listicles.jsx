import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import ExpandableCategoryListicle from 'Components/common/expandableCategoryListicle';
import colors from 'Static/typography/colors';

const ListicleWrapper = styled.div`
	display: grid;
	grid-template-columns: repeat(3, 1fr);
	grid-column-gap: 2.67rem;
	grid-row-gap: 7.12rem;
	margin-top: 7.12rem;

	.listicle-category {
		display: inherit;
		grid-row-gap: 2.67rem;
		grid-auto-rows: max-content;

		h2 {
			font-size: 2.67rem;
			font-weight: 600;
			line-height: 2.89rem;
		}

		.listicle {
			font-size: 1.78rem;

			&.show-all {
				color: ${colors.CYAN};

				&:hover {
					text-decoration: underline;
				}
			}

			&:hover {
				color: ${colors.CYAN};
			}
		}
	}

	@media (max-width: 768px) {
		grid-template-columns: unset;
		margin: 4.8rem 0 4rem;

		.listicle-category {
			grid-row-gap: 2.4rem;

			h2 {
				font-size: 2.4rem;
				line-height: 2.6rem;
			}

			.listicle {
				font-size: 1.6rem;
				line-height: 1.6rem;
				color: ${colors.CHARCOAL};
				text-decoration: none;

				&.active {
					color: ${colors.CYAN};
				}
			}
		}
	}
`;

const Listicles = ({ data }) => {
	const getListicleCategoryElements = data => {
		const listicles = data.map(({ NAME, SRC }, index) => {
			return (
				<a
					className='listicle'
					key={index}
					href={SRC}
					target='_blank'
					rel='noopener noreferrer'
				>
					{NAME}
				</a>
			);
		});
		return (
			<ExpandableCategoryListicle
				maxElementsVisible={5}
				listicles={listicles}
			/>
		);
	};

	const getListicleCategory = data =>
		data.map(({ HEADING, OPTIONS }, index) => (
			<div key={index} className='listicle-category'>
				<h2>{HEADING}</h2>
				{getListicleCategoryElements(OPTIONS)}
			</div>
		));

	return <ListicleWrapper>{getListicleCategory(data)}</ListicleWrapper>;
};

Listicles.propTypes = {
	data: PropTypes.any,
};

export default Listicles;
