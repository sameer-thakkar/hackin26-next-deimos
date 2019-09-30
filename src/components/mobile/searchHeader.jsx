import React from 'react';
import PropTypes from 'prop-types';
import SearchBox from 'Components/common/searchBox';
import { PAGE_TYPES } from 'Constants/constants';

const SearchHeader = ({ backClick, searched }) => (
	<div className='search-header-container'>
		<svg
			xmlns='http://www.w3.org/2000/svg'
			width='16'
			height='16'
			viewBox='0 0 32 32'
			onClick={backClick}
		>
			<polygon
				fill='#000000'
				fillRule='evenodd'
				points='32 20 7.6 20 18.8 8.8 16 6 0 22 16 38 18.8 35.2 7.6 24 32 24'
				transform='translate(0 -6)'
				opacity='.54'
			/>
		</svg>
		<SearchBox
			currentPage={PAGE_TYPES.SEARCH_LIST}
			placeholder={searched}
			hideSearchSvg={true}
		/>
	</div>
);

SearchHeader.propTypes = {
	backClick: PropTypes.func,
	searched: PropTypes.string,
};

export default SearchHeader;
