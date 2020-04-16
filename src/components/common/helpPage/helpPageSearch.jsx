import React from 'react';
// import Fuse from 'fuse';
import { Image } from '@headout/aer';
import { HELP_PAGE } from 'Constants/constants';

export default class Search extends React.Component {
	constructor(props) {
		super(props);
		this.state = {
			query: '',
			results: [],
		};
	}

	componentDidMount() {
		const script = document.createElement('script');
		script.src = `https://cdnjs.cloudflare.com/ajax/libs/fuse.js/3.4.4/fuse.min.js`;
		script.defer = true;
		document.body.appendChild(script);
	}

	findResults = query => {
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
		this.setState({ results });
	};

	search = e => {
		const { value } = e.target;
		this.setState({ query: value }, () =>
			this.findResults(this.state.query),
		);
	};

	clearSearch = () => this.setState({ query: '' });

	render() {
		const { results, query } = this.state;
		return (
			<div className='help-page-search-wrapper'>
				<Image src='https://cdn-imgix-open.headout.com/Home%20Page/noun-search-2017702@3x.png' />
				<input
					placeholder='Search help articles'
					onChange={this.search}
					value={query}
				/>
				{query && (
					<>
						<div className={`article-search-results`}>
							{results.map(({ NAME, SRC }) => (
								<a href={SRC}>{NAME}</a>
							))}
						</div>
						<div className='cancel-cta' onClick={this.clearSearch}>
							<img src='https://cdn-imgix-open.headout.com/Home%20Page/noun-cancel-1580467@3x.png' />
						</div>
					</>
				)}
			</div>
		);
	}
}
