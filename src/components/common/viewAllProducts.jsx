import React from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';
import { strings } from 'Constants/strings';
import styled from 'styled-components';

const ViewMore = styled.div`
	border: 0.2em solid #da394b;
	border-radius: 0.4em;
	width: 100%;
	height: 100%;
	display: grid;
	align-items: center;
	justify-content: center;
	text-decoration: none;
	text-align: center;
	color: #da394b;
	font-family: Graphik;
	font-style: normal;
	font-weight: 500;
	line-height: 2.8em;
	letter-spacing: 0.006em;
	cursor: pointer;
	.view-all-button {
		font-size: 2em;
	}
`;

class ViewAllProducts extends React.Component {
	static propTypes = {
		buttonText: PropTypes.string,
		viewAllLink: PropTypes.string.isRequired,
		href: PropTypes.string.isRequired,
		filterQuery: PropTypes.bool,
		remainingCardCount: PropTypes.number,
	};

	constructor(props) {
		super(props);
		this.componentName = 'view-all-products';
	}

	render() {
		const {
			viewAllLink,
			buttonText,
			href,
			remainingCardCount,
		} = this.props;
		if (remainingCardCount <= 0) return null;
		return (
			<Link passHref={true} prefetch={false} href={href} as={viewAllLink}>
				<a className='block'>
					<ViewMore>
						<div className='view-all-button'>
							+{remainingCardCount}{' '}
							{buttonText || strings.CMN_MORE}
						</div>
					</ViewMore>
				</a>
			</Link>
		);
	}
}

export default ViewAllProducts;
