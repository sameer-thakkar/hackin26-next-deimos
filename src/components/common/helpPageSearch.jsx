import React from 'react';
import styled from 'styled-components';
import { Image } from '@headout/aer';
import { HELP_PAGE } from 'Constants/constants';
import Conditional from 'Components/common/conditional';
import fonts from 'Static/typography/fonts';
import colors from 'Static/typography/colors';

const SearchWrapper = styled.div`
	border: 1px solid ${colors.GREY.DA};
	box-sizing: border-box;
	border-radius: 4px;
	padding: 1.78rem;
	width: 50.45rem;
	display: flex;
	flex-direction: row;
	margin-top: 6.23rem;
	align-items: center;
	position: relative;

	img {
		width: 1.78rem;
		height: 1.78rem;
	}

	input {
		font-size: 1.78rem;
		margin-left: 1.23rem;
		width: calc(100% - 20px);

		&:focus {
			outline: none;
			border: none;
		}
	}

	.article-search-results {
		display: grid;
		position: absolute;
		top: calc(100% + 20px);
		left: 0;
		width: 100%;
		background-color: ${colors.WHITE};
		border-radius: 2px;
		box-shadow: 0 3px 6px 0 rgba(0, 0, 0, 0.16);
		z-index: 1;

		a {
			padding: 2.5rem 3rem;
			border-bottom: 1px solid ${colors.GREY.EB};
			margin: 0;
			font-family: ${fonts.GRAPHIK};
			font-size: 2rem;
			line-height: 1.27;
			letter-spacing: normal;
			text-align: left;
			color: ${colors.CHARCOAL};
			text-decoration: none;

			&:hover {
				background-color: rgba(36, 161, 178, 0.2);
			}
		}
	}

	.cancel-cta {
		position: absolute;
		right: 20px;

		img {
			width: 1.78rem;
			height: 1.78rem;
			filter: invert(1);
		}
	}

	@media (max-width: 768px) {
		width: 100%;
		margin-top: 4rem;
		padding: 1.6rem;

		input {
			border: none;
		}
	}
`;

const HelpPageSearch = () => {
	const [query, setQuery] = React.useState('');
	const [results, setResults] = React.useState([]);

	React.useEffect(() => {
		const script = document?.createElement('script');
		script.src = `https://cdnjs.cloudflare.com/ajax/libs/fuse.js/3.4.4/fuse.min.js`;
		script.defer = true;
		document?.body.appendChild(script);
	}, []);

	const findResults = query => {
		const searchableItems = HELP_PAGE.LISTICLES.reduce(
			(accum, ele) => [...accum, ...ele.OPTIONS],
			[],
		);
		const options = {
			shouldSort: true,
			threshold: 0.6,
			location: 0,
			distance: 100,
			maxPatternLength: 32,
			minMatchCharLength: 1,
			keys: ['NAME'],
		};
		// eslint-disable-next-line no-undef
		const fuse = new Fuse(searchableItems, options);
		const results = fuse.search(query);
		setResults(results);
	};

	const search = e => {
		const { value } = e.target;
		setQuery(value);
		findResults(value);
	};

	return (
		<SearchWrapper>
			<Image src='https://cdn-imgix-open.headout.com/Home%20Page/noun-search-2017702@3x.png' />
			<input
				placeholder='Search help articles'
				onChange={search}
				value={query}
			/>
			<Conditional if={query}>
				<div className={`article-search-results`}>
					{results.map(({ NAME, SRC }) => (
						<a href={SRC} key={SRC}>
							{NAME}
						</a>
					))}
				</div>
				<div className='cancel-cta' onClick={() => setQuery('')}>
					<img
						src='https://cdn-imgix-open.headout.com/Home%20Page/noun-cancel-1580467@3x.png'
						alt='cancel'
					/>
				</div>
			</Conditional>
		</SearchWrapper>
	);
};

export default HelpPageSearch;
